"""
User views for ResumeForge.
"""

import logging
import re
from datetime import timedelta

from django.core.mail import send_mail
from django.utils import timezone
from django.conf import settings
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken

from .models import User, UserActivity, PasswordResetToken
from .email import send_password_reset_email, send_welcome_email
from .tasks import send_welcome_email_task, dispatch_welcome_email
from .serializers import (
    UserSerializer,
    UserCreateSerializer,
    UserProfileSerializer,
    UserActivitySerializer,
    ChangePasswordSerializer,
)
from .rate_limit import rate_limit_auth
from .auth_views import _set_token_cookies

logger = logging.getLogger(__name__)


def validate_password_strength(password):
    """Validate password meets security requirements."""
    errors = []
    if len(password) < 8:
        errors.append("Password must be at least 8 characters long.")
    if not re.search(r'[A-Z]', password):
        errors.append("Password must contain at least one uppercase letter.")
    if not re.search(r'[a-z]', password):
        errors.append("Password must contain at least one lowercase letter.")
    if not re.search(r'\d', password):
        errors.append("Password must contain at least one number.")
    return errors


class UserViewSet(viewsets.ModelViewSet):
    """ViewSet for User model."""

    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_serializer_class(self):
        if self.action == "create":
            return UserCreateSerializer
        if self.action == "retrieve":
            return UserProfileSerializer
        return UserSerializer

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        if self.action in ("list", "retrieve"):
            return [permissions.IsAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        if self.request.user.is_staff:
            return User.objects.all()
        return User.objects.filter(pk=self.request.user.pk)

    @rate_limit_auth("register", max_attempts=5, window=900)
    def create(self, request: Request, *args, **kwargs) -> Response:
        """Register a new user."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Validate password strength
        password = serializer.validated_data.get("password", "")
        password_errors = validate_password_strength(password)
        if password_errors:
            return Response(
                {"error": "Weak password.", "details": password_errors},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = serializer.save()
        refresh = RefreshToken.for_user(user)

        # Send welcome email asynchronously; fall back to a synchronous send
        # so registration never fails or hangs when the broker is unavailable.
        dispatch_welcome_email(user)

        # Issue tokens as HTTP-only cookies only. Returning them in the body
        # would defeat the cookie-based design (tokens readable by JS/XSS).
        response = Response(
            {"user": UserSerializer(user).data},
            status=status.HTTP_201_CREATED,
        )
        _set_token_cookies(
            response,
            refresh_token=str(refresh),
            access_token=str(refresh.access_token),
        )
        return response

    @action(detail=False, methods=["get", "patch"])
    def me(self, request: Request) -> Response:
        """Get or update current user profile."""
        if request.method == "GET":
            serializer = UserProfileSerializer(request.user)
            return Response(serializer.data)

        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @action(detail=False, methods=["post"])
    def change_password(self, request: Request) -> Response:
        """Change user password."""
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)

        new_password = serializer.validated_data["new_password"]

        # Validate password strength
        password_errors = validate_password_strength(new_password)
        if password_errors:
            return Response(
                {"error": "Weak password.", "details": password_errors},
                status=status.HTTP_400_BAD_REQUEST,
            )

        request.user.set_password(new_password)
        request.user.save()

        # Invalidate all existing sessions/tokens for this user
        tokens = OutstandingToken.objects.filter(user=request.user)
        for token in tokens:
            BlacklistedToken.objects.get_or_create(token=token)

        return Response({"message": "Password changed successfully"})

    @action(detail=False, methods=["get"])
    def activities(self, request: Request) -> Response:
        """Get user activities."""
        activities = UserActivity.objects.filter(user=request.user)[:50]
        serializer = UserActivitySerializer(activities, many=True)
        return Response(serializer.data)


# ─── Password Reset Views ────────────────────────────────────────────────────


class PasswordResetRequestView(APIView):
    """Request password reset - send code to email."""
    permission_classes = [permissions.AllowAny]

    @rate_limit_auth("pwreset_request", max_attempts=5, window=900)
    def post(self, request):
        email = request.data.get("email", "").strip()
        if not email:
            return Response(
                {"error": "Email is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Always return success message to prevent email enumeration
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Still return success to prevent email enumeration
            return Response(
                {"message": "If an account with this email exists, a reset code has been sent."},
                status=status.HTTP_200_OK,
            )

        PasswordResetToken.objects.filter(user=user, is_used=False).delete()

        token = PasswordResetToken.generate_token()
        expires_at = timezone.now() + timezone.timedelta(minutes=15)

        reset_token = PasswordResetToken.objects.create(
            user=user, email=email, token=token, expires_at=expires_at
        )

        try:
            send_password_reset_email(user, token)
        except Exception:
            logger.exception("Failed to send password reset email to %s", email)
            reset_token.delete()
            return Response(
                {"error": "Failed to send email. Please try again."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response(
            {"success": True, "message": "Password reset code sent"},
            status=status.HTTP_200_OK,
        )


class PasswordResetVerifyView(APIView):
    """Verify reset code."""
    permission_classes = [permissions.AllowAny]

    @rate_limit_auth("pwreset_verify", max_attempts=10, window=900)
    def post(self, request):
        email = request.data.get("email", "").strip()
        token = request.data.get("token", "").strip()

        if not email or not token:
            return Response(
                {"error": "Email and token are required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Same message/status as an unknown code so responses can't be
            # used to discover which emails are registered.
            return Response(
                {"error": "Invalid reset code"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            reset_token = PasswordResetToken.objects.get(
                user=user, email=email, token=token
            )
        except PasswordResetToken.DoesNotExist:
            return Response(
                {"error": "Invalid reset code"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not reset_token.is_valid():
            reset_token.increment_attempts()
            if reset_token.attempts >= 5:
                return Response(
                    {"error": "Too many attempts. Request a new reset code."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            elif timezone.now() > reset_token.expires_at:
                return Response(
                    {"error": "Reset code has expired. Request a new one."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            else:
                return Response(
                    {"error": "This code has already been used"},
                    status=status.HTTP_403_FORBIDDEN,
                )

        return Response(
            {"success": True, "message": "Code verified", "email": email},
            status=status.HTTP_200_OK,
        )


class PasswordResetCompleteView(APIView):
    """Complete password reset - set new password."""
    permission_classes = [permissions.AllowAny]

    @rate_limit_auth("pwreset_complete", max_attempts=10, window=900)
    def post(self, request):
        email = request.data.get("email", "").strip()
        token = request.data.get("token", "").strip()
        new_password = request.data.get("new_password", "")

        if not all([email, token, new_password]):
            return Response(
                {"error": "Email, token, and new password are required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(new_password) < 8:
            return Response(
                {"error": "Password must be at least 8 characters long"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Do not reveal whether the email is registered.
            return Response(
                {"error": "Invalid reset code"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            reset_token = PasswordResetToken.objects.get(
                user=user, email=email, token=token
            )
        except PasswordResetToken.DoesNotExist:
            return Response(
                {"error": "Invalid reset code"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not reset_token.is_valid():
            reset_token.increment_attempts()
            if reset_token.attempts >= 5:
                return Response(
                    {"error": "Too many attempts. Request a new reset code."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            return Response(
                {"error": "Invalid or expired reset code"},
                status=status.HTTP_403_FORBIDDEN,
            )

        user.set_password(new_password)
        user.save(update_fields=["password"])

        reset_token.mark_used()

        return Response(
            {"success": True, "message": "Password has been reset successfully."},
            status=status.HTTP_200_OK,
        )
