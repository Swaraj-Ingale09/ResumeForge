"""
PDF Operations module for ResumeForge.

Provides:
  - PDF generation with caching
  - Template-based rendering
  - Profiling and benchmarking
  - Thread-safe font registration
"""

from .caching import PDFCache, get_pdf_cache, make_cache_key, invalidate_resume_cache
from .renderer import PDFRenderer, get_renderer, list_templates, TEMPLATES
from .profiling import (
    profile_pdf,
    profile_context,
    BenchmarkRunner,
    BottleneckAnalyzer,
    MemoryMonitor,
    get_bottleneck_analyzer,
    get_memory_monitor,
)

__all__ = [
    # Caching
    "PDFCache",
    "get_pdf_cache",
    "make_cache_key",
    "invalidate_resume_cache",
    # Rendering
    "PDFRenderer",
    "get_renderer",
    "list_templates",
    "TEMPLATES",
    # Profiling
    "profile_pdf",
    "profile_context",
    "BenchmarkRunner",
    "BottleneckAnalyzer",
    "MemoryMonitor",
    "get_bottleneck_analyzer",
    "get_memory_monitor",
]
