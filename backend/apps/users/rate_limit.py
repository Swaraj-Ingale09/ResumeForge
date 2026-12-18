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

            # Get identifier using X-Forwarded-For if available, fallback to REMOTE_ADDR
            x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
            if x_forwarded_for:
                ip = x_forwarded_for.split(',')[0].strip()
            else:
                ip = request.META.get('REMOTE_ADDR', 'unknown')

            identifier = ip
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

            # Use atomic increment to prevent race conditions
            try:
                current = cache.incr(cache_key)
                if current == 1:
                    # First request, set expiry
                    cache.expire(cache_key, window)
                    current = 1
            except ValueError:
                # Key doesn't exist, create it
                cache.set(cache_key, 1, window)
                current = 1

            if current > max_attempts:
                try:
                    ttl = cache.ttl(cache_key) or window
                except Exception:
                    ttl = window
                response = JsonResponse({
                    "error": f"Too many attempts. Try again in {ttl // 60} minutes.",
                    "retry_after": ttl,
                }, status=429)
                response["Retry-After"] = str(ttl)
                return response

            # Get response
            response = view_func(*args, **kwargs)

            # If login/register failed, keep the count (don't clear)
            # Success — clear the counter
            if response.status_code < 400:
                cache.delete(cache_key)

            return response
        return _wrapped_view
    return decorator
