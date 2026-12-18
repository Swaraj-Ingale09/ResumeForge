"""
PDF Generation Benchmark Script.

Provides:
  - Benchmarking for different PDF generation approaches
  - Comparison between templates
  - Memory usage analysis
  - Performance regression detection

Usage:
    python -m pdf_operations.benchmark
    python -m pdf_operations.benchmark --iterations 100
    python -m pdf_operations.benchmark --compare
"""

from __future__ import annotations

import argparse
import gc
import io
import json
import sys
import time
import tracemalloc
from typing import Any, Dict, List

# Add parent directory to path
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from apps.pdf_operations.renderer import PDFRenderer, TEMPLATES, get_renderer
from apps.pdf_operations.caching import PDFCache, make_cache_key
from apps.pdf_operations.profiling import BenchmarkRunner, profile_context


# ─── Sample Resume Data ────────────────────────────────────────────────────

SAMPLE_RESUME = {
    "name": "John Doe",
    "personal_info": {
        "first_name": "John",
        "last_name": "Doe",
        "email": "john.doe@example.com",
        "phone": "+1 (555) 123-4567",
        "location": "San Francisco, CA",
        "linkedin_url": "linkedin.com/in/johndoe",
        "github_url": "github.com/johndoe",
        "professional_title": "Senior Software Engineer",
    },
    "summary": "Experienced software engineer with 8+ years of expertise in building scalable web applications. Proficient in Python, JavaScript, and cloud technologies. Passionate about clean code and mentorship.",
    "experience": [
        {
            "id": "1",
            "position": "Senior Software Engineer",
            "company": "Tech Corp",
            "location": "San Francisco, CA",
            "start_date": "2020-01",
            "end_date": "",
            "is_current": True,
            "highlights": [
                "Led development of microservices architecture serving 10M+ daily users",
                "Reduced API response time by 40% through query optimization",
                "Mentored team of 5 junior developers",
                "Implemented CI/CD pipeline reducing deployment time by 60%",
            ],
        },
        {
            "id": "2",
            "position": "Software Engineer",
            "company": "StartupXYZ",
            "location": "Austin, TX",
            "start_date": "2017-06",
            "end_date": "2019-12",
            "is_current": False,
            "highlights": [
                "Built real-time data processing pipeline using Apache Kafka",
                "Developed RESTful APIs serving 1M+ requests per day",
                "Implemented automated testing increasing code coverage from 40% to 85%",
            ],
        },
    ],
    "education": [
        {
            "id": "1",
            "degree": "Bachelor of Science",
            "field_of_study": "Computer Science",
            "institution": "University of California, Berkeley",
            "start_date": "2013-08",
            "end_date": "2017-05",
            "gpa": "3.8",
            "highlights": [],
        },
    ],
    "skills": [
        {"name": "Python", "category": "Programming Languages"},
        {"name": "JavaScript", "category": "Programming Languages"},
        {"name": "TypeScript", "category": "Programming Languages"},
        {"name": "React", "category": "Frameworks"},
        {"name": "Node.js", "category": "Frameworks"},
        {"name": "Django", "category": "Frameworks"},
        {"name": "PostgreSQL", "category": "Databases"},
        {"name": "Redis", "category": "Databases"},
        {"name": "AWS", "category": "Cloud"},
        {"name": "Docker", "category": "DevOps"},
        {"name": "Kubernetes", "category": "DevOps"},
        {"name": "Git", "category": "Tools"},
    ],
    "projects": [
        {
            "id": "1",
            "name": "Open Source CLI Tool",
            "description": "Command-line tool for automating deployment workflows",
            "technologies": ["Python", "Click", "AWS SDK"],
            "start_date": "2022-01",
            "end_date": "",
            "highlights": [
                "500+ GitHub stars",
                "Used by 100+ companies worldwide",
            ],
            "url": "https://github.com/johndoe/cli-tool",
            "github_url": "",
        },
    ],
    "certifications": [
        {
            "id": "1",
            "name": "AWS Solutions Architect",
            "issuer": "Amazon Web Services",
            "date_obtained": "2021-03",
            "credential_id": "AWS-SAA-123456",
            "credential_url": "",
        },
    ],
}


# ─── Benchmark Functions ───────────────────────────────────────────────────

def benchmark_single_template(
    template_name: str,
    iterations: int = 50,
    warmup: int = 5,
) -> Dict[str, Any]:
    """Benchmark a single template."""
    print(f"\n{'='*60}")
    print(f"Benchmarking template: {template_name}")
    print(f"{'='*60}")

    renderer = get_renderer(template_name)
    runner = BenchmarkRunner(iterations=iterations, warmup=warmup)

    result = runner.run(
        f"render_{template_name}",
        renderer.render,
        SAMPLE_RESUME,
    )

    print(f"  Mean: {result.mean_ms:.2f}ms")
    print(f"  Median: {result.median_ms:.2f}ms")
    print(f"  P95: {result.p95_ms:.2f}ms")
    print(f"  P99: {result.p99_ms:.2f}ms")
    print(f"  Min: {result.min_ms:.2f}ms")
    print(f"  Max: {result.max_ms:.2f}ms")
    print(f"  Stdev: {result.stdev_ms:.2f}ms")
    print(f"  Throughput: {result.throughput_per_sec:.2f} renders/sec")
    print(f"  Memory Peak: {result.memory_peak_kb:.2f}KB")

    return {
        "template": template_name,
        "result": result,
    }


def benchmark_all_templates(
    iterations: int = 50,
    warmup: int = 5,
) -> List[Dict[str, Any]]:
    """Benchmark all templates."""
    results = []

    for template_name in TEMPLATES:
        result = benchmark_single_template(template_name, iterations, warmup)
        results.append(result)

    return results


def benchmark_cache_performance(iterations: int = 100) -> Dict[str, Any]:
    """Benchmark cache performance."""
    print(f"\n{'='*60}")
    print("Benchmarking cache performance")
    print(f"{'='*60}")

    cache = PDFCache()
    renderer = get_renderer("default")

    # First render (cache miss)
    gc.collect()
    tracemalloc.start()
    start = time.perf_counter()

    pdf_bytes = renderer.render(SAMPLE_RESUME).getvalue()

    end = time.perf_counter()
    _, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    first_render_ms = (end - start) * 1000
    first_render_memory = peak / 1024

    # Cache the result
    cache_key = make_cache_key(SAMPLE_RESUME, "default")
    cache.set(cache_key, pdf_bytes)

    # Subsequent renders (cache hits)
    cache_hit_times = []
    for _ in range(iterations):
        gc.collect()
        start = time.perf_counter()
        cached = cache.get(cache_key)
        end = time.perf_counter()
        cache_hit_times.append((end - start) * 1000)

    avg_cache_hit = sum(cache_hit_times) / len(cache_hit_times)

    print(f"  First render: {first_render_ms:.2f}ms")
    print(f"  First render memory: {first_render_memory:.2f}KB")
    print(f"  Cache hit avg: {avg_cache_hit:.4f}ms")
    print(f"  Speedup: {first_render_ms / avg_cache_hit:.0f}x")

    return {
        "first_render_ms": first_render_ms,
        "first_render_memory_kb": first_render_memory,
        "cache_hit_avg_ms": avg_cache_hit,
        "speedup": first_render_ms / avg_cache_hit,
    }


def benchmark_memory_usage() -> Dict[str, Any]:
    """Benchmark memory usage across templates."""
    print(f"\n{'='*60}")
    print("Benchmarking memory usage")
    print(f"{'='*60}")

    results = {}

    for template_name in TEMPLATES:
        gc.collect()
        tracemalloc.start()

        renderer = get_renderer(template_name)
        pdf_buffer = renderer.render(SAMPLE_RESUME)
        pdf_bytes = pdf_buffer.getvalue()

        current, peak = tracemalloc.get_traced_memory()
        tracemalloc.stop()

        results[template_name] = {
            "current_kb": current / 1024,
            "peak_kb": peak / 1024,
            "pdf_size_kb": len(pdf_bytes) / 1024,
        }

        print(f"  {template_name}:")
        print(f"    Current: {current / 1024:.2f}KB")
        print(f"    Peak: {peak / 1024:.2f}KB")
        print(f"    PDF Size: {len(pdf_bytes) / 1024:.2f}KB")

    return results


# ─── Comparison Report ─────────────────────────────────────────────────────

def generate_comparison_report(results: List[Dict[str, Any]]) -> str:
    """Generate a comparison report."""
    report = []
    report.append("\n" + "=" * 80)
    report.append("PDF GENERATION BENCHMARK COMPARISON REPORT")
    report.append("=" * 80)
    report.append(f"\nSample Resume: {len(SAMPLE_RESUME.get('experience', []))} experiences, "
                  f"{len(SAMPLE_RESUME.get('skills', []))} skills, "
                  f"{len(SAMPLE_RESUME.get('projects', []))} projects")

    # Sort by mean time
    sorted_results = sorted(results, key=lambda x: x["result"].mean_ms)

    report.append("\n--- Performance Ranking (Fastest to Slowest) ---\n")
    report.append(f"{'Template':<15} {'Mean (ms)':<12} {'P95 (ms)':<12} {'Throughput':<15} {'Memory (KB)':<12}")
    report.append("-" * 66)

    for i, result in enumerate(sorted_results, 1):
        r = result["result"]
        report.append(
            f"{result['template']:<15} "
            f"{r.mean_ms:<12.2f} "
            f"{r.p95_ms:<12.2f} "
            f"{r.throughput_per_sec:<15.2f} "
            f"{r.memory_peak_kb:<12.2f}"
        )

    # Speedup comparison
    if len(sorted_results) >= 2:
        fastest = sorted_results[0]["result"]
        slowest = sorted_results[-1]["result"]
        speedup = slowest.mean_ms / fastest.mean_ms if fastest.mean_ms > 0 else 0

        report.append(f"\n--- Speedup Analysis ---")
        report.append(f"Fastest: {sorted_results[0]['template']} ({fastest.mean_ms:.2f}ms)")
        report.append(f"Slowest: {sorted_results[-1]['template']} ({slowest.mean_ms:.2f}ms)")
        report.append(f"Speedup: {speedup:.2f}x")

    return "\n".join(report)


# ─── Main Entry Point ──────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="PDF Generation Benchmark")
    parser.add_argument("--iterations", type=int, default=50, help="Number of iterations")
    parser.add_argument("--warmup", type=int, default=5, help="Number of warmup iterations")
    parser.add_argument("--compare", action="store_true", help="Compare all templates")
    parser.add_argument("--memory", action="store_true", help="Benchmark memory usage")
    parser.add_argument("--cache", action="store_true", help="Benchmark cache performance")
    parser.add_argument("--template", type=str, help="Benchmark specific template")

    args = parser.parse_args()

    print("PDF Generation Benchmark")
    print("========================")
    print(f"Iterations: {args.iterations}")
    print(f"Warmup: {args.warmup}")

    if args.cache:
        benchmark_cache_performance(args.iterations)
    elif args.memory:
        benchmark_memory_usage()
    elif args.template:
        benchmark_single_template(args.template, args.iterations, args.warmup)
    elif args.compare:
        results = benchmark_all_templates(args.iterations, args.warmup)
        report = generate_comparison_report(results)
        print(report)
    else:
        # Default: compare all templates
        results = benchmark_all_templates(args.iterations, args.warmup)
        report = generate_comparison_report(results)
        print(report)


if __name__ == "__main__":
    main()
