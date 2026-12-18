"""
AI services admin configuration for ResumeForge.
"""

from django.contrib import admin
from .models import AIUsageLog, AIUsageLimit, AIUsageSummary, PromptTemplate


@admin.register(AIUsageLog)
class AIUsageLogAdmin(admin.ModelAdmin):
    list_display = ("user", "feature", "tokens_used", "created_at")
    list_filter = ("feature", "created_at")
    search_fields = ("user__email",)
    readonly_fields = ("created_at",)


@admin.register(AIUsageLimit)
class AIUsageLimitAdmin(admin.ModelAdmin):
    list_display = ("tier", "daily_limit", "monthly_limit", "tokens_per_request")
    list_filter = ("tier",)


@admin.register(PromptTemplate)
class PromptTemplateAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "version", "is_active", "model_hint")
    list_filter = ("category", "is_active")
    search_fields = ("name", "description")


@admin.register(AIUsageSummary)
class AIUsageSummaryAdmin(admin.ModelAdmin):
    list_display = ("user", "date", "provider", "task_type", "call_count", "total_tokens", "total_cost_usd")
    list_filter = ("provider", "task_type", "date")
    search_fields = ("user__email",)
    readonly_fields = ("id",)


# ─── AI Validation Audit Logs ───────────────────────────────────────────────

from .validators.audit import AIModificationLog


@admin.register(AIModificationLog)
class AIModificationLogAdmin(admin.ModelAdmin):
    list_display = [
        "id", "user", "resume", "operation", "validation_result",
        "findings_count", "rollback_triggered", "created_at",
    ]
    list_filter = ["operation", "validation_result", "rollback_triggered", "created_at"]
    search_fields = ["user__email", "resume__title"]
    readonly_fields = [
        "id", "user", "resume", "operation", "ai_provider", "ai_model",
        "validation_passed", "validation_result", "findings_count",
        "critical_findings", "high_findings", "medium_findings", "low_findings",
        "findings_detail", "rollback_triggered", "snapshot_id",
        "sections_modified", "before_snapshot", "after_snapshot",
        "processing_time_ms", "ip_address", "user_agent", "metadata",
        "created_at",
    ]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
