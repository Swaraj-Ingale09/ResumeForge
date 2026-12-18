"""
Cookie-based JWT authentication backend for DRF.

Reads the access token from an HTTP-only cookie instead of
the Authorization header. Falls back to the header for API
clients (Postman, mobile apps, etc.).
"""

from django.conf import settings
from rest_framework import authentication, exceptions
from rest_framework.request import Request
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError

ACCESS_TOKEN_COOKIE_NAME = "rf_access_token"


class CookieJWTAuthentication(JWTAuthentication):
    """
    DRF authentication class that reads JWT from cookies.

    Priority:
    1. HTTP-only cookie (`rf_access_token`)
    2. Authorization header (for API clients)

    This allows both browser-based (cookie) and programmatic (header) access.
    """

    def authenticate(self, request: Request):
        # Try cookie first
        raw_token = request.COOKIES.get(ACCESS_TOKEN_COOKIE_NAME)

        if raw_token:
            return self._validate_token(request, raw_token)

        # Fallback to Authorization header (for API clients)
        return super().authenticate(request)

    def _validate_token(self, request: Request, raw_token: str):
        """Validate the raw token and return (user, validated_token)."""
        try:
            validated_token = self.get_validated_token(raw_token)
        except InvalidToken as e:
            raise exceptions.AuthenticationFailed(
                "Invalid or expired token",
                code="token_not_valid",
            )
        except TokenError as e:
            raise exceptions.AuthenticationFailed(
                "Token error",
                code="token_error",
            )

        user = self.get_user(validated_token)

        if user is None:
            raise exceptions.AuthenticationFailed(
                "User not found",
                code="user_not_found",
            )

        return (user, validated_token)
