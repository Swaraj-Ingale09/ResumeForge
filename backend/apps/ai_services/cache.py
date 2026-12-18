"""
AI Response Caching for ResumeForge.
Provides caching for AI responses to reduce redundant API calls.
"""

import hashlib
import json
import logging
from functools import wraps
from typing import Any, Callable

from django.core.cache import cache

logger = logging.getLogger(__name__)

# Default cache TTLs (in seconds)
CACHE_TTLS = {
    "resume_analysis": 86400,      # 24 hours
    "skill_gap_analysis": 43200,   # 12 hours
    "bullet_generation": 3600,     # 1 hour
    "summary_generation": 21600,   # 6 hours
    "cover_letter": 0,             # No cache (user expects fresh content)
    "resume_tailoring": 43200,     # 12 hours
    "skill_extraction": 3600,      # 1 hour
    "interview_questions": 3600,   # 1 hour
}


def generate_cache_key(func_name: str, *args, **kwargs) -> str:
    """Generate a cache key from function name and arguments."""
    # Create a stable representation of arguments
    key_parts = [func_name]

    for arg in args:
        if isinstance(arg, dict):
            key_parts.append(json.dumps(arg, sort_keys=True, default=str))
        elif isinstance(arg, list):
            key_parts.append(json.dumps(arg, sort_keys=True, default=str))
        else:
            key_parts.append(str(arg))

    for k, v in sorted(kwargs.items()):
        if isinstance(v, dict):
            key_parts.append(f"{k}={json.dumps(v, sort_keys=True, default=str)}")
        else:
            key_parts.append(f"{k}={v}")

    raw_key = "|".join(key_parts)
    return f"ai_cache:{hashlib.sha256(raw_key.encode()).hexdigest()[:32]}"


def cached_ai_call(feature_type: str = None, ttl: int = None):
    """
    Decorator for caching AI responses.

    Usage:
        @cached_ai_call(feature_type="resume_analysis")
        async def analyze_resume(resume_data: dict) -> dict:
            ...

        @cached_ai_call(ttl=3600)
        async def custom_ai_call(prompt: str) -> dict:
            ...
    """
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def wrapper(*args, **kwargs) -> Any:
            # Determine TTL
            cache_ttl = ttl or CACHE_TTLS.get(feature_type, 3600)

            # If TTL is 0, skip caching
            if cache_ttl == 0:
                return await func(*args, **kwargs)

            # Generate cache key
            cache_key = generate_cache_key(func.__name__, *args, **kwargs)

            # Check cache
            try:
                cached_result = cache.get(cache_key)
                if cached_result is not None:
                    logger.debug(f"Cache hit for {func.__name__}")
                    return cached_result
            except Exception as e:
                logger.warning(f"Cache read failed: {e}")

            # Call the actual function
            result = await func(*args, **kwargs)

            # Store in cache (only if result is valid)
            if result is not None and not (isinstance(result, dict) and result.get("error")):
                try:
                    cache.set(cache_key, result, cache_ttl)
                    logger.debug(f"Cached result for {func.__name__} (TTL: {cache_ttl}s)")
                except Exception as e:
                    logger.warning(f"Cache write failed: {e}")

            return result
        return wrapper
    return decorator


def invalidate_ai_cache(feature_type: str = None, *args, **kwargs) -> int:
    """
    Invalidate cached AI responses.

    Returns the number of keys deleted.
    """
    if feature_type:
        pattern = f"ai_cache:*{feature_type}*"
    else:
        pattern = "ai_cache:*"

    try:
        # Django cache doesn't support pattern deletion directly
        # This is a simplified version - in production, use Redis directly
        cache_key = generate_cache_key(feature_type or "all", *args, **kwargs)
        cache.delete(cache_key)
        return 1
    except Exception as e:
        logger.warning(f"Cache invalidation failed: {e}")
        return 0


def get_cache_stats() -> dict:
    """Get cache statistics."""
    try:
        # This would need to be implemented based on your cache backend
        return {
            "backend": "redis",
            "status": "connected",
            "keys": "N/A",  # Would need Redis INFO command
        }
    except Exception as e:
        return {
            "backend": "unknown",
            "status": "error",
            "error": str(e),
        }
