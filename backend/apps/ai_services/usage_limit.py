from django.utils import timezone
from django.conf import settings
from datetime import timedelta
from .models import AIUsageLog, AIUsageLimit


class AIUsageLimitExceeded(Exception):
    """Raised when user exceeds AI usage limits."""
    def __init__(self, limit_type, current, maximum, resets_at=None):
        self.limit_type = limit_type
        self.current = current
        self.maximum = maximum
        self.resets_at = resets_at
        super().__init__(
            f"AI {limit_type} limit exceeded: {current}/{maximum}. "
            f"Resets at {resets_at}" if resets_at else
            f"AI {limit_type} limit exceeded: {current}/{maximum}"
        )


def get_user_tier(user):
    """Determine user's tier. Default to 'free'."""
    return getattr(user, "subscription_tier", "free")


def get_usage_limit(tier="free"):
    """Get usage limits for a tier."""
    limit, _ = AIUsageLimit.objects.get_or_create(
        tier=tier,
        defaults={"daily_limit": 5, "monthly_limit": 100}
    )
    return limit


def get_today_usage(user):
    """Count user's AI requests today."""
    today = timezone.now().date()
    return AIUsageLog.objects.filter(
        user=user,
        created_at__date=today
    ).count()


def get_monthly_usage(user):
    """Count user's AI requests this month."""
    now = timezone.now()
    start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    return AIUsageLog.objects.filter(
        user=user,
        created_at__gte=start_of_month
    ).count()


def check_usage_limit(user):
    """Check if user can make another AI request. Raises AIUsageLimitExceeded if not."""
    tier = get_user_tier(user)
    limits = get_usage_limit(tier)

    daily_count = get_today_usage(user)
    if daily_count >= limits.daily_limit:
        tomorrow = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=1)
        raise AIUsageLimitExceeded(
            "daily", daily_count, limits.daily_limit, resets_at=tomorrow
        )

    monthly_count = get_monthly_usage(user)
    if monthly_count >= limits.monthly_limit:
        now = timezone.now()
        if now.month == 12:
            next_month = now.replace(year=now.year+1, month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
        else:
            next_month = now.replace(month=now.month+1, day=1, hour=0, minute=0, second=0, microsecond=0)
        raise AIUsageLimitExceeded(
            "monthly", monthly_count, limits.monthly_limit, resets_at=next_month
        )

    return {
        "daily_remaining": limits.daily_limit - daily_count,
        "monthly_remaining": limits.monthly_limit - monthly_count,
        "daily_limit": limits.daily_limit,
        "monthly_limit": limits.monthly_limit,
    }


def log_ai_usage(user, feature, tokens_used=0, **meta):
    """
    Log an AI request.

    ``meta`` optionally accepts model-identifying and metering fields:
    provider, model, task_type, status, latency_ms, input_tokens,
    output_tokens, total_tokens, estimated_cost_usd, error_message,
    retry_count, metadata.
    """
    allowed = {
        "provider", "model", "task_type", "status", "latency_ms",
        "input_tokens", "output_tokens", "total_tokens",
        "estimated_cost_usd", "error_message", "retry_count", "metadata",
    }
    fields = {k: v for k, v in meta.items() if k in allowed}
    fields.setdefault("provider", "")
    fields.setdefault("model", "")

    AIUsageLog.objects.create(
        user=user,
        feature=feature,
        tokens_used=tokens_used,
        **fields,
    )


def get_usage_stats(user):
    """Get current usage stats for the user."""
    tier = get_user_tier(user)
    limits = get_usage_limit(tier)
    daily_used = get_today_usage(user)
    monthly_used = get_monthly_usage(user)

    return {
        "tier": tier,
        "daily": {
            "used": daily_used,
            "limit": limits.daily_limit,
            "remaining": max(0, limits.daily_limit - daily_used),
        },
        "monthly": {
            "used": monthly_used,
            "limit": limits.monthly_limit,
            "remaining": max(0, limits.monthly_limit - monthly_used),
        },
    }
