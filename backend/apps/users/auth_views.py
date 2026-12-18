"""
Cookie-based JWT authentication views for ResumeForge.

Tokens are set as HTTP-only, Secure, SameSite cookies instead of
being returned in the JSON response body. This prevents XSS theft
from browser storage.
"""

import logging
import os
from datetime import timedelta

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_POST
from rest_framework import status, permissions
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .models import User
from .serializers import UserSerializer, UserCreateSerializer
from .rate_limit import rate_limit_auth
from .tasks import dispatch_welcome_email

logger = logging.getLogger(__name__)

# ─── Cookie Configuration ──────────────────────────────────────────────────

COOKIE_ACCESS_TOKEN_NAME = "rf_access_token"
COOKIE_REFRESH_TOKEN_NAME = "rf_refresh_token"

# Access token: short-lived, HTTP-only
ACCESS_TOKEN_MAX_AGE = 15 * 60  # 15 minutes in seconds

# Refresh token: long-lived, HTTP-only
REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60  # 7 days in seconds

# Cross-site deployments need SameSite=None; Secure. Keep local development
# usable over HTTP while defaulting production cookies for separate frontend/API domains.
COOKIE_SECURE = not settings.DEBUG
COOKIE_SAMESITE = os.environ.get(
    "AUTH_COOKIE_SAMESITE",
    "Lax" if settings.DEBUG else "None",
).capitalize()
if COOKIE_SAMESITE not in {"Lax", "Strict", "None"}:
    raise ImproperlyConfigured("AUTH_COOKIE_SAMESITE must be Lax, Strict, or None.")
if COOKIE_SAMESITE == "None" and not COOKIE_SECURE:
    raise ImproperlyConfigured("AUTH_COOKIE_SAMESITE=None requires secure auth cookies.")
COOKIE_DOMAIN = None

# Lazily-built hash used to equalize login timing for unknown emails.
_DUMMY_HASH = None


def _equalize_timing(password: str) -> None:
    """
    Perform a real PBKDF2 verification against a throwaway hash.

    Called when the email is unknown so the response takes roughly the same
    time as a valid-credentials path, preventing user enumeration via timing.
    """
    global _DUMMY_HASH
    if _DUMMY_HASH is None:
        from django.contrib.auth.hashers import make_password
        _DUMMY_HASH = make_password("timing-equalization-placeholder")
    from django.contrib.auth.hashers import check_password
    check_password(password, _DUMMY_HASH)


def _set_token_cookies(response: Response, refresh_token: str, access_token: str) -> None:
    """Set JWT tokens as HTTP-only cookies on the response."""
    response.set_cookie(
        key=COOKIE_ACCESS_TOKEN_NAME,
        value=access_token,
        max_age=ACCESS_TOKEN_MAX_AGE,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        domain=COOKIE_DOMAIN,
        path="/",
    )
    response.set_cookie(
        key=COOKIE_REFRESH_TOKEN_NAME,
        value=refresh_token,
        max_age=REFRESH_TOKEN_MAX_AGE,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        domain=COOKIE_DOMAIN,
        path="/",
    )


def _delete_token_cookies(response: Response) -> None:
    """Clear JWT cookies from the response."""
    response.delete_cookie(
        COOKIE_ACCESS_TOKEN_NAME,
        path="/",
        domain=COOKIE_DOMAIN,
    )
    response.delete_cookie(
        COOKIE_REFRESH_TOKEN_NAME,
        path="/",
        domain=COOKIE_DOMAIN,
    )


# ─── Custom Auth Views ─────────────────────────────────────────────────────

class CookieLoginView(APIView):
    """
    POST /api/v1/auth/login/
    Authenticates user and returns tokens as HTTP-only cookies.
    Body: { "email": "...", "password": "..." }
    Response: { "user": { ... }, "message": "Login successful" }
    """
    permission_classes = [permissions.AllowAny]
    authentication_classes = []  # No auth required for login

    @rate_limit_auth("login", max_attempts=10, window=900)
    def post(self, request: Request) -> Response:
        email = request.data.get("email", "").strip()
        password = request.data.get("password", "")

        if not email or not password:
            return Response(
                {"error": "Email and password are required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Authenticate user.
        # A dummy hash check on unknown emails burns comparable CPU so response
        # timing can't be used to enumerate registered accounts.
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            user = None
            _equalize_timing(password)

        if user is not None and not user.check_password(password):
            user = None

        # Deactivated accounts must not be able to log in.
        if user is not None and not user.is_active:
            logger.warning("Login attempt for deactivated account: %s", email)
            return Response(
                {"error": "Invalid credentials"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if user is None:
            return Response(
                {"error": "Invalid credentials"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        # Generate tokens
        refresh = RefreshToken.for_user(user)

        response = Response({
            "user": UserSerializer(user).data,
            "message": "Login successful",
        }, status=status.HTTP_200_OK)

        _set_token_cookies(
            response,
            refresh_token=str(refresh),
            access_token=str(refresh.access_token),
        )

        return response


class CookieRefreshView(APIView):
    """
    POST /api/v1/auth/refresh/
    Reads refresh token from cookie, returns new access token as cookie.
    Also rotates the refresh token (issues new one).
    """
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_classes = []  # Will use custom rate limiting

    @rate_limit_auth("refresh", max_attempts=30, window=900)
    def post(self, request: Request) -> Response:
        refresh_token = request.COOKIES.get(COOKIE_REFRESH_TOKEN_NAME)

        if not refresh_token:
            return Response(
                {"error": "No refresh token found"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            refresh = RefreshToken(refresh_token)
            # Rotation: only blacklist if rotation is enabled and token exists
            if settings.SIMPLE_JWT.get("BLACKLIST_AFTER_ROTATION", False):
                try:
                    from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken
                    outstanding = OutstandingToken.objects.get(token=refresh_token)
                    BlacklistedToken.objects.get_or_create(defaults={"token": outstanding}, token=outstanding)
                except (OutstandingToken.DoesNotExist, ImportError):
                    pass

            # Generate new tokens — get user from token payload since RefreshToken has no .user attribute
            user_id = refresh.payload.get("user_id")
            user = User.objects.get(id=user_id)
            new_refresh = RefreshToken.for_user(user)

            response = Response(
                {"message": "Token refreshed", "success": True},
                status=status.HTTP_200_OK,
            )

            _set_token_cookies(
                response,
                refresh_token=str(new_refresh),
                access_token=str(new_refresh.access_token),
            )

            return response

        except (TokenError, User.DoesNotExist) as e:
            logger.warning("Token refresh failed: %s", e)
            response = Response(
                {"error": "Invalid or expired refresh token"},
                status=status.HTTP_401_UNAUTHORIZED,
            )
            _delete_token_cookies(response)
            return response


class CookieLogoutView(APIView):
    """
    POST /api/v1/auth/logout/
    Blacklists refresh token and clears all auth cookies.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request: Request) -> Response:
        refresh_token = request.COOKIES.get(COOKIE_REFRESH_TOKEN_NAME)

        # Blacklist the refresh token if present
        if refresh_token:
            try:
                outstanding = OutstandingToken.objects.get(
                    token=refresh_token,
                )
                BlacklistedToken.objects.get_or_create(token=outstanding)
            except OutstandingToken.DoesNotExist:
                pass

        response = Response(
            {"message": "Logged out successfully"},
            status=status.HTTP_200_OK,
        )
        _delete_token_cookies(response)
        return response


class CookieRegisterView(APIView):
    """
    POST /api/v1/auth/register/
    Registers a new user and returns tokens as HTTP-only cookies.
    Body: { "email", "password", "username", "first_name", "last_name" }
    """
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    @rate_limit_auth("register", max_attempts=5, window=900)
    def post(self, request: Request) -> Response:
        import re

        serializer = UserCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Validate password strength
        password = serializer.validated_data.get("password", "")
        errors = []
        if len(password) < 8:
            errors.append("Password must be at least 8 characters long.")
        if not re.search(r'[A-Z]', password):
            errors.append("Password must contain at least one uppercase letter.")
        if not re.search(r'[a-z]', password):
            errors.append("Password must contain at least one lowercase letter.")
        if not re.search(r'\d', password):
            errors.append("Password must contain at least one number.")
        if errors:
            return Response(
                {"error": "Weak password.", "details": errors},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = serializer.save()
        refresh = RefreshToken.for_user(user)

        # Send welcome email (async via Celery, synchronous fallback)
        dispatch_welcome_email(user)

        response = Response({
            "user": UserSerializer(user).data,
            "message": "Registration successful",
        }, status=status.HTTP_201_CREATED)

        _set_token_cookies(
            response,
            refresh_token=str(refresh),
            access_token=str(refresh.access_token),
        )

        return response


class CookieMeView(APIView):
    """
    GET /api/v1/auth/me/
    Returns current user profile. Reads token from cookie.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request: Request) -> Response:
        return Response(UserSerializer(request.user).data)
