"""
Celery tasks for user-related email notifications and periodic maintenance.
"""

import logging
import socket
from datetime import timedelta
from urllib.parse import urlparse

from celery import shared_task
from django.conf import settings
from django.contrib.auth import get_user_model
from django.utils import timezone

logger = logging.getLogger(__name__)
User = get_user_model()


def broker_reachable(timeout=0.5):
    """Quick check that the Celery broker accepts connections."""
    url = urlparse(settings.CELERY_BROKER_URL)
    try:
        with socket.create_connection(
            (url.hostname or "localhost", url.port or 6379), timeout=timeout
        ):
            return True
    except OSError:
        return False


def dispatch_welcome_email(user):
    """
    Queue the welcome email via Celery when the broker is up; otherwise send
    it synchronously. Registration must never hang or fail on email delivery.
    """
    if broker_reachable():
        try:
            send_welcome_email_task.delay(str(user.id))
            return
        except Exception:
            logger.warning(
                "Failed to queue welcome email for user %s - sending synchronously",
                user.id,
                exc_info=True,
            )
    else:
        logger.warning(
            "Celery broker unavailable - sending welcome email synchronously for user %s",
            user.id,
        )

    from apps.users.email import send_welcome_email

    try:
        send_welcome_email(user)
    except Exception:
        logger.exception("Fallback welcome email failed for user %s", user.id)


@shared_task(name="users.send_welcome_email", bind=True, max_retries=3)
def send_welcome_email_task(self, user_id):
    """
    Send welcome email to a newly registered user.
    Retries up to 3 times on failure with exponential backoff.
    """
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        logger.error("Welcome email task: user %s not found", user_id)
        return {"status": "error", "message": "User not found"}

    from apps.users.email import send_welcome_email

    try:
        result = send_welcome_email(user)
        if result:
            return {"status": "success", "email": user.email}
        else:
            raise Exception("send_welcome_email returned False")
    except Exception as exc:
        logger.exception("Welcome email task failed for user %s", user_id)
        raise self.retry(exc=exc, countdown=60 * (self.request.retries + 1))


@shared_task(name="users.clean_expired_tokens")
def clean_expired_tokens():
    """Clean expired password reset tokens."""
    from apps.users.models import PasswordResetToken

    expired = PasswordResetToken.objects.filter(expires_at__lt=timezone.now())
    count = expired.count()
    expired.delete()
    logger.info("Cleaned %d expired password reset tokens", count)
    return f"Cleaned {count} expired tokens"


@shared_task(name="users.purge_blacklisted_tokens")
def purge_blacklisted_tokens():
    """Purge blacklisted tokens older than 30 days."""
    from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken

    cutoff = timezone.now() - timedelta(days=30)
    blacklisted = BlacklistedToken.objects.filter(blacklisted_at__lt=cutoff)
    count = blacklisted.count()
    blacklisted.delete()
    logger.info("Purged %d blacklisted tokens", count)
    return f"Purged {count} blacklisted tokens"


@shared_task(name="ai_services.aggregate_usage_stats")
def aggregate_usage_stats():
    """Aggregate AI usage statistics daily (DB-side aggregation, no O(n) Python loop)."""
    from django.db.models import Avg, Count, Q, Sum
    from apps.ai_services.models import AIUsageLog, AIUsageSummary

    today = timezone.now().date()
    yesterday = today - timedelta(days=1)

    rows = (
        AIUsageLog.objects.filter(created_at__date=yesterday)
        .values("user_id", "provider", "task_type")
        .annotate(
            call_count=Count("id"),
            success_count=Count("id", filter=Q(status="success")),
            error_count=Count("id", filter=Q(status__in=["error", "failed"])),
            total_tokens=Sum("tokens_used"),
            total_cost=Sum("estimated_cost_usd"),
            avg_latency=Avg("latency_ms"),
        )
    )

    count = 0
    for row in rows:
        AIUsageSummary.objects.update_or_create(
            user_id=row["user_id"],
            date=yesterday,
            provider=row["provider"] or "",
            task_type=row["task_type"] or "",
            defaults={
                "call_count": row["call_count"] or 0,
                "success_count": row["success_count"] or 0,
                "error_count": row["error_count"] or 0,
                "total_tokens": row["total_tokens"] or 0,
                "total_cost_usd": row["total_cost"] or 0,
                "avg_latency_ms": int(row["avg_latency"] or 0),
            },
        )
        count += 1

    if not count:
        return "No usage logs for yesterday"

    logger.info("Aggregated usage stats into %d summary rows", count)
    return f"Aggregated stats for {count} rows"
