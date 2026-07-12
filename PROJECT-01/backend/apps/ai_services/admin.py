"""
AI services admin configuration for ResumeForge.
"""

from django.contrib import admin
from .models import AIUsageLog, AIUsageLimit, PromptTemplate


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
