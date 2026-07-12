"""Rate limiting for authentication endpoints."""
import time
from functools import wraps
from django.http import JsonResponse
from django.core.cache import cache


def rate_limit_auth(key_prefix, max_attempts=5, window=900):
    """
    Rate limit auth endpoints.
    Works with both function-based views and DRF ViewSet methods.
    key_prefix: 'login', 'register', etc.
    max_attempts: max attempts in window
    window: time window in seconds (default 15 min)
    """
    def decorator(view_func):
        @wraps(view_func)
        def _wrapped_view(*args, **kwargs):
            # Detect if called as ViewSet method (self, request) vs function view (request)
            # DRF ViewSet methods receive (self, request), function views receive (request)
            from rest_framework.request import Request
            if len(args) >= 2 and isinstance(args[1], Request):
                # ViewSet method: args = (self, request, ...)
                self_instance = args[0]
                request = args[1]
                remaining_args = args[2:]
            elif len(args) >= 1 and isinstance(args[0], Request):
                # Function-based view: args = (request, ...)
                request = args[0]
                remaining_args = args[1:]
            else:
                # Fallback — treat first arg as request
                request = args[0]
                remaining_args = args[1:]

            # Get identifier (IP + email or just IP)
            identifier = request.META.get('REMOTE_ADDR', 'unknown')
            if request.method == 'POST':
                try:
                    import json
                    body = json.loads(request.body) if request.body else {}
                    email = body.get('email', '')
                    if email:
                        identifier = f"{identifier}:{email}"
                except (json.JSONDecodeError, AttributeError):
                    pass

            cache_key = f"auth:{key_prefix}:{identifier}"

            # Get current attempts
            attempts = cache.get(cache_key, 0)

            if attempts >= max_attempts:
                ttl = cache.ttl(cache_key) or window
                return JsonResponse({
                    "error": f"Too many attempts. Try again in {ttl // 60} minutes.",
                    "retry_after": ttl,
                }, status=429)

            # Increment attempts
            cache.set(cache_key, attempts + 1, window)

            # Get response
            response = view_func(*args, **kwargs)

            # If login/register failed, keep the count
            if response.status_code >= 400:
                cache.set(cache_key, attempts + 1, window)
            else:
                # Success — clear the counter
                cache.delete(cache_key)

            return response
        return _wrapped_view
    return decorator
