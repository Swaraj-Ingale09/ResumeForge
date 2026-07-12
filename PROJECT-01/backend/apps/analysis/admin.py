"""
Admin configuration for analysis app.
"""

from django.contrib import admin
from .models import ResumeAnalysis, BulletPoint, CoverLetter


@admin.register(ResumeAnalysis)
class ResumeAnalysisAdmin(admin.ModelAdmin):
    list_display = ("resume", "overall_score", "ats_score", "content_score", "impact_score", "created_at")
    search_fields = ("resume__title", "user__email")
    list_filter = ("created_at",)
    readonly_fields = ("id", "created_at")
    ordering = ("-created_at",)


@admin.register(BulletPoint)
class BulletPointAdmin(admin.ModelAdmin):
    list_display = ("resume", "category", "rating", "is_used", "created_at")
    search_fields = ("enhanced_text", "resume__title")
    list_filter = ("category", "is_used", "created_at")
    readonly_fields = ("id", "created_at")
    ordering = ("-created_at",)


@admin.register(CoverLetter)
class CoverLetterAdmin(admin.ModelAdmin):
    list_display = ("job_title", "company_name", "tone", "word_count", "is_saved", "created_at")
    search_fields = ("job_title", "company_name")
    list_filter = ("tone", "is_saved", "created_at")
    readonly_fields = ("id", "word_count", "created_at")
    ordering = ("-created_at",)
