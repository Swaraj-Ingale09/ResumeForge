"""
PDF Generation Caching Layer.

Provides:
  - LRU cache for rendered PDFs
  - Template-based caching
  - Hash-based cache keys
  - Memory-efficient cache with size limits
  - Cache invalidation strategies
"""

from __future__ import annotations

import hashlib
import io
import json
import logging
import threading
import time
from collections import OrderedDict
from dataclasses import dataclass, field
from functools import lru_cache
from typing import Any, Callable, Dict, Optional, Tuple

logger = logging.getLogger(__name__)


# ─── Cache Configuration ───────────────────────────────────────────────────

@dataclass
class CacheConfig:
    """Configuration for PDF caching."""
    max_entries: int = 128
    max_memory_mb: float = 256.0
    ttl_seconds: int = 3600  # 1 hour
    enable_memory_cache: bool = True
    enable_template_cache: bool = True
    enable_hash_cache: bool = True


# ─── Cache Entry ───────────────────────────────────────────────────────────

@dataclass
class CacheEntry:
    """A single cache entry."""
    key: str
    value: bytes
    size_bytes: int
    created_at: float
    last_accessed: float
    access_count: int = 0
    metadata: Dict[str, Any] = field(default_factory=dict)

    @property
    def is_expired(self) -> bool:
        """Check if the entry has expired."""
        return time.time() - self.created_at > self.metadata.get("ttl", 3600)

    @property
    def age_seconds(self) -> float:
        """Get the age of the entry in seconds."""
        return time.time() - self.created_at


# ─── PDF Cache ─────────────────────────────────────────────────────────────

class PDFCache:
    """
    Thread-safe LRU cache for PDF documents.

    Features:
      - LRU eviction when max entries exceeded
      - TTL-based expiration
      - Memory-aware eviction
      - Hash-based cache keys
      - Statistics tracking
    """

    def __init__(self, config: Optional[CacheConfig] = None):
        self._config = config or CacheConfig()
        self._cache: OrderedDict[str, CacheEntry] = OrderedDict()
        self._lock = threading.RLock()
        self._stats = {
            "hits": 0,
            "misses": 0,
            "evictions": 0,
            "total_size_bytes": 0,
        }

    def get(self, key: str) -> Optional[bytes]:
        """Get a value from the cache."""
        with self._lock:
            entry = self._cache.get(key)
            if entry is None:
                self._stats["misses"] += 1
                return None

            if entry.is_expired:
                del self._cache[key]
                self._stats["total_size_bytes"] -= entry.size_bytes
                self._stats["misses"] += 1
                return None

            # Move to end (most recently used)
            self._cache.move_to_end(key)
            entry.last_accessed = time.time()
            entry.access_count += 1
            self._stats["hits"] += 1
            return entry.value

    def set(
        self,
        key: str,
        value: bytes,
        ttl: Optional[int] = None,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> None:
        """Set a value in the cache."""
        with self._lock:
            # Remove existing entry if present
            if key in self._cache:
                old_entry = self._cache[key]
                self._stats["total_size_bytes"] -= old_entry.size_bytes
                del self._cache[key]

            # Evict if necessary
            self._evict_if_needed(len(value))

            # Create new entry
            entry = CacheEntry(
                key=key,
                value=value,
                size_bytes=len(value),
                created_at=time.time(),
                last_accessed=time.time(),
                metadata={
                    "ttl": ttl or self._config.ttl_seconds,
                    **(metadata or {}),
                },
            )

            self._cache[key] = entry
            self._stats["total_size_bytes"] += len(value)

    def invalidate(self, key: str) -> bool:
        """Invalidate a specific cache entry."""
        with self._lock:
            if key in self._cache:
                entry = self._cache[key]
                self._stats["total_size_bytes"] -= entry.size_bytes
                del self._cache[key]
                return True
            return False

    def clear(self) -> int:
        """Clear all cache entries."""
        with self._lock:
            count = len(self._cache)
            self._cache.clear()
            self._stats["total_size_bytes"] = 0
            return count

    def get_stats(self) -> Dict[str, Any]:
        """Get cache statistics."""
        with self._lock:
            total_requests = self._stats["hits"] + self._stats["misses"]
            hit_rate = (
                self._stats["hits"] / total_requests
                if total_requests > 0
                else 0
            )

            return {
                "entries": len(self._cache),
                "max_entries": self._config.max_entries,
                "total_size_mb": round(
                    self._stats["total_size_bytes"] / (1024 * 1024), 2
                ),
                "max_size_mb": self._config.max_memory_mb,
                "hits": self._stats["hits"],
                "misses": self._stats["misses"],
                "hit_rate": round(hit_rate * 100, 2),
                "evictions": self._stats["evictions"],
            }

    def _evict_if_needed(self, new_entry_size: int) -> None:
        """Evict entries if cache is full."""
        # Evict by count
        while len(self._cache) >= self._config.max_entries:
            if self._cache:
                key, entry = self._cache.popitem(last=False)
                self._stats["total_size_bytes"] -= entry.size_bytes
                self._stats["evictions"] += 1
            else:
                break

        # Evict by memory
        max_bytes = int(self._config.max_memory_mb * 1024 * 1024)
        while (
            self._stats["total_size_bytes"] + new_entry_size > max_bytes
            and self._cache
        ):
            key, entry = self._cache.popitem(last=False)
            self._stats["total_size_bytes"] -= entry.size_bytes
            self._stats["evictions"] += 1


# ─── Hash-Based Cache Keys ─────────────────────────────────────────────────

def make_cache_key(
    resume_data: Dict[str, Any],
    template_id: str = "default",
    prefix: str = "pdf",
) -> str:
    """
    Generate a deterministic cache key from resume data.

    The key is based on the content hash of the resume data and template,
    ensuring that identical resumes with the same template produce the same key.
    """
    # Create a normalized representation
    normalized = {
        "resume": resume_data,
        "template": template_id,
    }

    # Sort keys for deterministic hashing
    content = json.dumps(normalized, sort_keys=True, default=str)
    content_hash = hashlib.sha256(content.encode()).hexdigest()[:16]

    return f"{prefix}:{template_id}:{content_hash}"


# ─── Cached Renderer Decorator ─────────────────────────────────────────────

def cached_pdf_render(
    cache: Optional[PDFCache] = None,
    key_fn: Optional[Callable[..., str]] = None,
    ttl: Optional[int] = None,
):
    """
    Decorator that caches PDF render results.

    Usage:
        cache = PDFCache()

        @cached_pdf_render(cache=cache)
        def render_resume_pdf(resume_data, template_id):
            # Expensive PDF generation
            return pdf_bytes
    """
    _cache = cache or PDFCache()

    def decorator(func: Callable) -> Callable:
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            # Generate cache key
            if key_fn:
                cache_key = key_fn(*args, **kwargs)
            else:
                # Try to extract resume_data and template_id from args/kwargs
                resume_data = kwargs.get("resume_data") or (args[0] if args else {})
                template_id = kwargs.get("template_id", "default")
                cache_key = make_cache_key(resume_data, template_id)

            # Check cache
            cached_value = _cache.get(cache_key)
            if cached_value is not None:
                logger.debug(f"Cache hit for {cache_key}")
                return io.BytesIO(cached_value)

            # Render PDF
            result = func(*args, **kwargs)

            # Convert to bytes if needed
            if isinstance(result, io.BytesIO):
                pdf_bytes = result.getvalue()
            elif isinstance(result, bytes):
                pdf_bytes = result
            else:
                return result

            # Cache the result
            _cache.set(cache_key, pdf_bytes, ttl=ttl)
            logger.debug(f"Cached PDF for {cache_key}")

            return io.BytesIO(pdf_bytes)

        # Expose cache methods
        wrapper.cache = _cache
        wrapper.cache_clear = _cache.clear
        wrapper.cache_stats = _cache.get_stats

        return wrapper

    return decorator


# ─── Singleton Cache Instance ──────────────────────────────────────────────

_global_cache: Optional[PDFCache] = None
_cache_lock = threading.Lock()


def get_pdf_cache(config: Optional[CacheConfig] = None) -> PDFCache:
    """Get or create the global PDF cache instance."""
    global _global_cache
    if _global_cache is None:
        with _cache_lock:
            if _global_cache is None:
                _global_cache = PDFCache(config)
    return _global_cache


def invalidate_resume_cache(resume_id: str) -> int:
    """Invalidate all cache entries for a specific resume."""
    cache = get_pdf_cache()
    count = 0
    with cache._lock:
        keys_to_remove = [
            key for key in cache._cache
            if resume_id in key
        ]
        for key in keys_to_remove:
            entry = cache._cache[key]
            cache._stats["total_size_bytes"] -= entry.size_bytes
            del cache._cache[key]
            count += 1
    return count
