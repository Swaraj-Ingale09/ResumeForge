"""
AI services models: usage tracking, limits, analytics, and prompt versioning.
"""

import uuid
from django.db import models
from django.conf import settings
from apps.common.models import SoftDeleteMixin


class AIUsageLog(SoftDeleteMixin):
    """Tracks each AI feature usage per user for rate limiting and analytics."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ai_usage_logs",
    )
    # Rate limiting fields (used by usage_limit.py)
    feature = models.CharField(max_length=100, db_index=True)
    tokens_used = models.PositiveIntegerField(default=0)
    # Detailed analytics fields
    provider = models.CharField(max_length=20, blank=True, default="")
    model = models.CharField(max_length=100, blank=True, default="")
    task_type = models.CharField(max_length=50, blank=True, default="")
    status = models.CharField(max_length=20, blank=True, default="")
    input_tokens = models.PositiveIntegerField(default=0)
    output_tokens = models.PositiveIntegerField(default=0)
    total_tokens = models.PositiveIntegerField(default=0)
    estimated_cost_usd = models.DecimalField(max_digits=10, decimal_places=6, default=0)
    latency_ms = models.PositiveIntegerField(default=0)
    ttft_ms = models.PositiveIntegerField(default=0)
    error_message = models.TextField(blank=True, default="")
    error_code = models.CharField(max_length=50, blank=True, default="")
    retry_count = models.PositiveIntegerField(default=0)
    metadata = models.JSONField(default=dict, blank=True)
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        db_table = "ai_usage_logs"
        verbose_name = "AI usage log"
        verbose_name_plural = "AI usage logs"
        indexes = [
            models.Index(fields=["user", "feature", "created_at"]),
            models.Index(fields=["provider", "task_type"]),
        ]

    def __str__(self):
        return f"{self.user} - {self.feature} ({self.tokens_used} tokens)"


class AIUsageLimit(SoftDeleteMixin):
    """Per-tier AI usage limits."""

    TIER_CHOICES = [
        ("free", "Free"),
        ("starter", "Starter"),
        ("pro", "Pro"),
        ("enterprise", "Enterprise"),
    ]

    tier = models.CharField(max_length=20, choices=TIER_CHOICES, unique=True, db_index=True)
    daily_limit = models.PositiveIntegerField(default=5)
    monthly_limit = models.PositiveIntegerField(default=100)
    tokens_per_request = models.PositiveIntegerField(default=4000)

    class Meta:
        db_table = "ai_usage_limits"
        verbose_name = "AI usage limit"
        verbose_name_plural = "AI usage limits"

    def __str__(self):
        return f"{self.tier}: {self.daily_limit}/day, {self.monthly_limit}/month"


class AIUsageSummary(models.Model):
    """Pre-aggregated AI usage summaries for fast dashboard queries."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ai_usage_summaries",
    )
    date = models.DateField(db_index=True)
    provider = models.CharField(max_length=20, db_index=True)
    task_type = models.CharField(max_length=50, db_index=True)

    call_count = models.PositiveIntegerField(default=0)
    success_count = models.PositiveIntegerField(default=0)
    error_count = models.PositiveIntegerField(default=0)
    total_input_tokens = models.PositiveIntegerField(default=0)
    total_output_tokens = models.PositiveIntegerField(default=0)
    total_tokens = models.PositiveIntegerField(default=0)
    total_cost_usd = models.DecimalField(max_digits=10, decimal_places=6, default=0)
    avg_latency_ms = models.PositiveIntegerField(default=0)
    p95_latency_ms = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ["user", "date", "provider", "task_type"]
        db_table = "ai_usage_summaries"
        verbose_name = "AI usage summary"
        verbose_name_plural = "AI usage summaries"

    def __str__(self):
        return f"{self.user} - {self.date} - {self.provider} - {self.task_type}"


class PromptTemplate(SoftDeleteMixin):
    """Version-controlled prompt templates."""

    CATEGORY_CHOICES = [
        ("resume_analysis", "Resume Analysis"),
        ("bullet_generation", "Bullet Generation"),
        ("cover_letter", "Cover Letter"),
        ("skill_gap", "Skill Gap Analysis"),
        ("interview_question", "Interview Question"),
        ("portfolio_blurb", "Portfolio Blurb"),
        ("career_advice", "Career Advice"),
    ]

    name = models.CharField(max_length=200, db_index=True)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, db_index=True)
    version = models.PositiveIntegerField(default=1)
    template = models.TextField(
        help_text="Prompt template with {variable} placeholders"
    )
    system_prompt = models.TextField(blank=True, default="")
    variables = models.JSONField(
        default=list,
        help_text="List of variable names used in the template",
    )
    is_active = models.BooleanField(default=True)
    model_hint = models.CharField(
        max_length=100,
        blank=True,
        default="",
        help_text="Suggested model for this prompt (e.g. 'qwen3', 'gpt-4')",
    )
    temperature = models.FloatField(default=0.7)
    max_tokens = models.PositiveIntegerField(default=2048)
    description = models.TextField(blank=True, default="")
    created_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="prompt_templates",
    )

    class Meta:
        ordering = ["category", "name", "-version"]
        unique_together = ["name", "version"]
        db_table = "prompt_templates"
        verbose_name = "prompt template"
        verbose_name_plural = "prompt templates"

    def __str__(self):
        return f"{self.name} v{self.version} ({self.category})"

    def render(self, **kwargs):
        """Render the template with provided variables."""
        rendered = self.template
        for key, value in kwargs.items():
            rendered = rendered.replace(f"{{{key}}}", str(value))
        return rendered

    @classmethod
    def get_active(cls, name):
        """Get the latest active version of a prompt template."""
        return cls.objects.filter(name=name, is_active=True).order_by("-version").first()
