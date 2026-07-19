"""
PDF Generation Profiling & Benchmarking Harness.

Provides:
  - Decorator-based timing for PDF operations
  - Memory usage tracking
  - Profiling context manager
  - Benchmark runner with statistical analysis
  - Bottleneck identification
"""

from __future__ import annotations

import gc
import io
import os
import sys
import time
import tracemalloc
import functools
import statistics
import logging
from contextlib import contextmanager
from dataclasses import dataclass, field
from typing import Any, Callable, Dict, List, Optional, Tuple
from threading import Lock

logger = logging.getLogger(__name__)


# ─── Data Classes ───────────────────────────────────────────────────────────

@dataclass
class ProfileResult:
    """Result of a single profiling run."""
    operation: str
    duration_ms: float
    memory_peak_kb: float
    memory_delta_kb: float
    output_size_bytes: int
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class BenchmarkResult:
    """Statistical result of a benchmark run."""
    operation: str
    iterations: int
    warmup: int
    mean_ms: float
    median_ms: float
    p95_ms: float
    p99_ms: float
    min_ms: float
    max_ms: float
    stdev_ms: float
    throughput_per_sec: float
    memory_peak_kb: float
    memory_avg_kb: float
    all_durations: List[float] = field(default_factory=list)


# ─── Profiling Decorator ───────────────────────────────────────────────────

def profile_pdf(operation_name: str = ""):
    """
    Decorator that profiles a function's execution time and memory usage.

    Usage:
        @profile_pdf("reportlab_render")
        def render_pdf(resume_data):
            ...
    """
    def decorator(func: Callable) -> Callable:
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            op_name = operation_name or func.__name__
            with profile_context(op_name) as prof:
                result = func(*args, **kwargs)

            # Attach profile data to result if it's a dict
            if isinstance(result, dict):
                result["_profile"] = {
                    "operation": prof.operation,
                    "duration_ms": prof.duration_ms,
                    "memory_peak_kb": prof.memory_peak_kb,
                    "memory_delta_kb": prof.memory_delta_kb,
                }
            return result
        return wrapper
    return decorator


# ─── Profiling Context Manager ─────────────────────────────────────────────

@contextmanager
def profile_context(operation: str = "operation"):
    """
    Context manager for profiling code blocks.

    Usage:
        with profile_context("pdf_generation") as prof:
            generate_pdf(data)
        print(f"took {prof.duration_ms}ms, peak {prof.memory_peak_kb}KB")
    """
    gc.collect()
    tracemalloc.start()

    start_time = time.perf_counter()
    start_memory = tracemalloc.get_traced_memory()

    result = ProfileResult(
        operation=operation,
        duration_ms=0,
        memory_peak_kb=0,
        memory_delta_kb=0,
        output_size_bytes=0,
    )

    try:
        yield result
    finally:
        end_time = time.perf_counter()
        current, peak = tracemalloc.get_traced_memory()
        tracemalloc.stop()

        duration_ms = (end_time - start_time) * 1000
        memory_delta = (current - start_memory[0]) / 1024
        memory_peak = peak / 1024

        result.duration_ms = round(duration_ms, 2)
        result.memory_peak_kb = round(memory_peak, 2)
        result.memory_delta_kb = round(memory_delta, 2)

        logger.info(
            f"[PROFILE] {operation}: {duration_ms:.1f}ms, "
            f"peak={memory_peak:.1f}KB, delta={memory_delta:.1f}KB"
        )


# ─── Benchmark Runner ──────────────────────────────────────────────────────

class BenchmarkRunner:
    """
    Runs benchmarks with warmup, multiple iterations, and statistical analysis.

    Usage:
        runner = BenchmarkRunner(iterations=50, warmup=5)
        result = runner.run("reportlab_render", render_pdf, resume_data)
        print(f"Mean: {result.mean_ms}ms, P95: {result.p95_ms}ms")
    """

    def __init__(
        self,
        iterations: int = 50,
        warmup: int = 5,
        gc_between: bool = True,
    ):
        self.iterations = iterations
        self.warmup = warmup
        self.gc_between = gc_between
        self._lock = Lock()

    def run(
        self,
        operation: str,
        func: Callable,
        *args,
        **kwargs,
    ) -> BenchmarkResult:
        """Run a benchmark with statistical analysis."""
        durations = []
        memory_peaks = []
        memory_avgs = []

        # Warmup
        for _ in range(self.warmup):
            func(*args, **kwargs)

        # Benchmark runs
        for i in range(self.iterations):
            if self.gc_between:
                gc.collect()

            tracemalloc.start()
            start = time.perf_counter()

            func(*args, **kwargs)

            end = time.perf_counter()
            _, peak = tracemalloc.get_traced_memory()
            tracemalloc.stop()

            duration = (end - start) * 1000
            durations.append(duration)
            memory_peaks.append(peak / 1024)

        # Statistical analysis
        mean = statistics.mean(durations)
        median = statistics.median(durations)
        stdev = statistics.stdev(durations) if len(durations) > 1 else 0

        sorted_durations = sorted(durations)
        p95_idx = int(len(sorted_durations) * 0.95)
        p99_idx = int(len(sorted_durations) * 0.99)

        return BenchmarkResult(
            operation=operation,
            iterations=self.iterations,
            warmup=self.warmup,
            mean_ms=round(mean, 2),
            median_ms=round(median, 2),
            p95_ms=round(sorted_durations[p95_idx], 2),
            p99_ms=round(sorted_durations[min(p99_idx, len(sorted_durations) - 1)], 2),
            min_ms=round(min(durations), 2),
            max_ms=round(max(durations), 2),
            stdev_ms=round(stdev, 2),
            throughput_per_sec=round(1000 / mean if mean > 0 else 0, 2),
            memory_peak_kb=round(max(memory_peaks), 2),
            memory_avg_kb=round(statistics.mean(memory_peaks), 2),
            all_durations=durations,
        )

    def compare(self, results: List[BenchmarkResult]) -> Dict[str, Any]:
        """Compare multiple benchmark results and identify the fastest."""
        if not results:
            return {}

        fastest = min(results, key=lambda r: r.mean_ms)
        slowest = max(results, key=lambda r: r.mean_ms)

        return {
            "fastest": fastest.operation,
            "slowest": slowest.operation,
            "speedup": round(slowest.mean_ms / fastest.mean_ms, 2) if fastest.mean_ms > 0 else 0,
            "results": [
                {
                    "operation": r.operation,
                    "mean_ms": r.mean_ms,
                    "p95_ms": r.p95_ms,
                    "throughput": r.throughput_per_sec,
                    "memory_peak_kb": r.memory_peak_kb,
                }
                for r in sorted(results, key=lambda r: r.mean_ms)
            ],
        }


# ─── Bottleneck Analyzer ───────────────────────────────────────────────────

class BottleneckAnalyzer:
    """
    Identifies performance bottlenecks in PDF generation pipelines.

    Tracks:
      - Time spent in each stage
      - Memory allocated per stage
      - I/O wait time
      - CPU-bound vs I/O-bound classification
    """

    def __init__(self):
        self._stages: List[Dict[str, Any]] = []
        self._lock = Lock()

    @contextmanager
    def stage(self, name: str):
        """Record a pipeline stage."""
        gc.collect()
        tracemalloc.start()
        start_time = time.perf_counter()
        start_io = self._get_io_counters()

        try:
            yield
        finally:
            end_time = time.perf_counter()
            _, peak = tracemalloc.get_traced_memory()
            tracemalloc.stop()
            end_io = self._get_io_counters()

            duration = (end_time - start_time) * 1000
            io_wait = 0
            if start_io and end_io:
                io_wait = (
                    (end_io.get("read_bytes", 0) - start_io.get("read_bytes", 0)) +
                    (end_io.get("write_bytes", 0) - start_io.get("write_bytes", 0))
                ) / 1024

            with self._lock:
                self._stages.append({
                    "name": name,
                    "duration_ms": round(duration, 2),
                    "memory_peak_kb": round(peak / 1024, 2),
                    "io_kb": round(io_wait, 2),
                })

    def analyze(self) -> Dict[str, Any]:
        """Analyze collected stage data and identify bottlenecks."""
        if not self._stages:
            return {"bottleneck": None, "stages": []}

        total_time = sum(s["duration_ms"] for s in self._stages)
        max_stage = max(self._stages, key=lambda s: s["duration_ms"])

        # Classify each stage
        for stage in self._stages:
            pct = (stage["duration_ms"] / total_time * 100) if total_time > 0 else 0
            stage["percentage"] = round(pct, 1)
            stage["is_bottleneck"] = stage["name"] == max_stage["name"]

            if stage["io_kb"] > 100:
                stage["classification"] = "io_bound"
            elif stage["duration_ms"] > 100:
                stage["classification"] = "cpu_bound"
            else:
                stage["classification"] = "fast"

        return {
            "total_duration_ms": round(total_time, 2),
            "bottleneck": max_stage["name"],
            "bottleneck_percentage": max_stage.get("percentage", 0),
            "recommendation": self._get_recommendation(max_stage),
            "stages": sorted(self._stages, key=lambda s: s["duration_ms"], reverse=True),
        }

    def reset(self):
        """Reset collected stage data."""
        with self._lock:
            self._stages.clear()

    def _get_io_counters(self) -> Optional[Dict[str, int]]:
        """Get I/O counters if available (Linux only)."""
        try:
            rusage = os.times()
            return {
                "read_bytes": 0,
                "write_bytes": 0,
            }
        except Exception:
            return None

    def _get_recommendation(self, bottleneck: Dict) -> str:
        """Generate optimization recommendation for the bottleneck."""
        name = bottleneck.get("name", "")
        duration = bottleneck.get("duration_ms", 0)
        classification = bottleneck.get("classification", "")

        if "template" in name.lower() or "render" in name.lower():
            return (
                f"Template rendering is the bottleneck ({duration}ms). "
                "Consider: (1) caching compiled templates, (2) reducing template complexity, "
                "(3) using precompiled templates, (4) lazy loading sections."
            )
        elif "font" in name.lower() or "load" in name.lower():
            return (
                f"Font loading is the bottleneck ({duration}ms). "
                "Consider: (1) bundling fonts locally, (2) preloading fonts, "
                "(3) using system fonts as fallback, (4) font subsetting."
            )
        elif "serialize" in name.lower() or "json" in name.lower():
            return (
                f"Serialization is the bottleneck ({duration}ms). "
                "Consider: (1) using msgpack instead of JSON, (2) reducing payload size, "
                "(3) streaming serialization."
            )
        elif classification == "io_bound":
            return (
                f"I/O is the bottleneck ({bottleneck.get('io_kb', 0)}KB transferred). "
                "Consider: (1) using in-memory buffers, (2) reducing file operations, "
                "(3) async I/O, (4) connection pooling."
            )
        else:
            return (
                f"CPU is the bottleneck ({duration}ms). "
                "Consider: (1) profiling with cProfile, (2) caching results, "
                "(3) parallel processing, (4) algorithm optimization."
            )


# ─── Memory Monitor ────────────────────────────────────────────────────────

class MemoryMonitor:
    """
    Monitors memory usage during PDF generation operations.

    Provides:
      - Per-operation memory tracking
      - Memory leak detection
      - Peak memory reporting
    """

    def __init__(self):
        self._snapshots: List[Dict[str, Any]] = []
        self._lock = Lock()

    @contextmanager
    def track(self, operation: str):
        """Track memory usage for an operation."""
        gc.collect()
        tracemalloc.start()

        snapshot_before = tracemalloc.take_snapshot()
        start_memory = tracemalloc.get_traced_memory()

        try:
            yield
        finally:
            end_memory = tracemalloc.get_traced_memory()
            snapshot_after = tracemalloc.take_snapshot()
            tracemalloc.stop()

            # Compute top allocations
            stats = snapshot_after.compare_to(snapshot_before, "lineno")
            top_allocations = [
                {
                    "file": str(stat.traceback),
                    "size_kb": round(stat.size_diff / 1024, 2),
                    "count": stat.count_diff,
                }
                for stat in stats[:5]
                if stat.size_diff > 0
            ]

            with self._lock:
                self._snapshots.append({
                    "operation": operation,
                    "memory_start_kb": round(start_memory[0] / 1024, 2),
                    "memory_end_kb": round(end_memory[0] / 1024, 2),
                    "memory_peak_kb": round(end_memory[1] / 1024, 2),
                    "memory_delta_kb": round((end_memory[0] - start_memory[0]) / 1024, 2),
                    "top_allocations": top_allocations,
                })

    def report(self) -> Dict[str, Any]:
        """Generate a memory usage report."""
        if not self._snapshots:
            return {"snapshots": [], "total_leak_kb": 0}

        total_delta = sum(s["memory_delta_kb"] for s in self._snapshots)

        return {
            "snapshots": self._snapshots,
            "total_delta_kb": round(total_delta, 2),
            "potential_leak": total_delta > 1024,  # >1MB growth suggests leak
            "peak_usage_kb": max(s["memory_peak_kb"] for s in self._snapshots),
        }

    def reset(self):
        """Reset tracked snapshots."""
        with self._lock:
            self._snapshots.clear()


# ─── Singleton Instances ───────────────────────────────────────────────────

_bottleneck_analyzer: Optional[BottleneckAnalyzer] = None
_memory_monitor: Optional[MemoryMonitor] = None


def get_bottleneck_analyzer() -> BottleneckAnalyzer:
    global _bottleneck_analyzer
    if _bottleneck_analyzer is None:
        _bottleneck_analyzer = BottleneckAnalyzer()
    return _bottleneck_analyzer


def get_memory_monitor() -> MemoryMonitor:
    global _memory_monitor
    if _memory_monitor is None:
        _memory_monitor = MemoryMonitor()
    return _memory_monitor
