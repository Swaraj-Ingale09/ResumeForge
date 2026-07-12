"""Security middleware for ResumeForge."""
import time
from django.http import JsonResponse
from django.core.cache import cache


class SecurityHeadersMiddleware:
    """Add security headers to all responses."""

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

        # HSTS (only if HTTPS)
        if request.is_secure():
            response['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'

        return response


class RateLimitMiddleware:
    """Global rate limiting by IP."""

    def __init__(self, get_response):
        self.get_response = get_response
        self.rate_limit = 100  # requests per minute
        self.window = 60

    def __call__(self, request):
        ip = request.META.get('REMOTE_ADDR', 'unknown')
        cache_key = f"ratelimit:{ip}"

        try:
            requests = cache.get(cache_key, 0)
            if requests >= self.rate_limit:
                return JsonResponse({
                    "error": "Too many requests. Slow down.",
                    "retry_after": self.window,
                }, status=429)
            cache.set(cache_key, requests + 1, self.window)
        except Exception:
            pass

        response = self.get_response(request)
        return response
