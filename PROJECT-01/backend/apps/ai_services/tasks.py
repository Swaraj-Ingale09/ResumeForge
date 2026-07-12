"""
Celery tasks for AI usage analytics aggregation.
"""

from celery import shared_task
from django.db.models import Count, Sum, Avg, Max, Q
from django.utils import timezone
from datetime import timedelta


@shared_task(name="ai_services.aggregate_daily_usage")
def aggregate_daily_usage():
    """
    Aggregate AI usage logs into daily summaries.
    Runs hourly via Celery Beat.
    """
    from apps.ai_services.models import AIUsageLog, AIUsageSummary

    yesterday = (timezone.now() - timedelta(days=1)).date()

    logs = AIUsageLog.objects.filter(
        created_at__date=yesterday,
    ).values("user", "provider", "task_type").annotate(
        call_count=Count("id"),
        success_count=Count("id", filter=Q(status="success")),
        total_input_tokens=Sum("input_tokens"),
        total_output_tokens=Sum("output_tokens"),
        total_tokens=Sum("total_tokens"),
        total_cost_usd=Sum("estimated_cost_usd"),
        avg_latency_ms=Avg("latency_ms"),
        p95_latency_ms=Max("latency_ms"),
    )

    created = 0
    for entry in logs:
        AIUsageSummary.objects.update_or_create(
            user_id=entry["user"],
            date=yesterday,
            provider=entry["provider"],
            task_type=entry["task_type"],
            defaults={
                "call_count": entry["call_count"],
                "success_count": entry["success_count"],
                "error_count": entry["call_count"] - entry["success_count"],
                "total_input_tokens": entry["total_input_tokens"] or 0,
                "total_output_tokens": entry["total_output_tokens"] or 0,
                "total_tokens": entry["total_tokens"] or 0,
                "total_cost_usd": entry["total_cost_usd"] or 0,
                "avg_latency_ms": int(entry["avg_latency_ms"] or 0),
                "p95_latency_ms": int(entry["p95_latency_ms"] or 0),
            },
        )
        created += 1

    return f"Aggregated {created} usage summaries for {yesterday}"
