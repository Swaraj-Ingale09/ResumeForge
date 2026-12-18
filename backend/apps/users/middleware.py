"""Security middleware for ResumeForge."""
import time
import uuid
from django.conf import settings
from django.http import JsonResponse
from django.core.cache import cache


def get_client_ip(request) -> str:
    """
    Resolve the client IP.

    X-Forwarded-For is only honoured when TRUST_PROXY is enabled; otherwise a
    client could spoof it to rotate identities and evade rate limiting.
    """
    if getattr(settings, "TRUST_PROXY", False):
        x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
        if x_forwarded_for:
            return x_forwarded_for.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR", "unknown")


class RequestIDMiddleware:
    """Add unique request ID for tracing and debugging."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Get or generate request ID
        request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
        request.request_id = request_id

        response = self.get_response(request)

        # Add request ID to response
        response["X-Request-ID"] = request_id

        return response


class SecurityHeadersMiddleware:
    """Add security headers to all responses."""

    # Conservative CSP for server-rendered HTML (Django admin, DRF browsable
    # API, drf-spectacular docs). JSON API responses are not documents and are
    # intentionally left untouched so they can't break API consumers.
    # 'unsafe-inline' is required by Django admin / DRF / Swagger UI.
    HTML_CSP = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' "
        "https://cdn.jsdelivr.net https://unpkg.com; "
        "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://unpkg.com; "
        "img-src 'self' data: https:; "
        "font-src 'self' data:; "
        "connect-src 'self'; "
        "frame-ancestors 'none'; "
        "base-uri 'self'; "
        "form-action 'self'"
    )

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)

        # Security headers
        response['X-Content-Type-Options'] = 'nosniff'
        response['X-Frame-Options'] = 'DENY'
        response['X-XSS-Protection'] = '1; mode=block'
        response['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        response['Permissions-Policy'] = 'camera=(), microphone=(), geolocation=()'

        # CSP only on HTML responses (avoids impacting JSON API consumers).
        if 'text/html' in response.get('Content-Type', '') and not response.has_header('Content-Security-Policy'):
            response['Content-Security-Policy'] = self.HTML_CSP

        # HSTS (only if HTTPS)
        if request.is_secure():
            response['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'

        return response


class RateLimitMiddleware:
    """Global rate limiting by IP (race-safe via cache.incr)."""

    def __init__(self, get_response):
        self.get_response = get_response
        self.rate_limit = 100  # requests per minute
        self.window = 60

    def __call__(self, request):
        ip = get_client_ip(request)
        cache_key = f"ratelimit:{ip}"

        try:
            # Atomic increment avoids the read-modify-write race of get/set.
            try:
                requests = cache.incr(cache_key)
            except ValueError:
                # Key doesn't exist yet: seed it (add won't overwrite), then
                # increment. If another worker seeded it first, incr wins.
                cache.add(cache_key, 0, self.window)
                requests = cache.incr(cache_key)

            if requests > self.rate_limit:
                response = JsonResponse({
                    "error": "Too many requests. Slow down.",
                    "retry_after": self.window,
                }, status=429)
                response["Retry-After"] = str(self.window)
                return response
        except Exception:
            # Fail open if the cache backend is unavailable.
            pass

        response = self.get_response(request)
        return response
