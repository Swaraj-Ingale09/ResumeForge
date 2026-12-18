"""
Admin configuration for templates app.
"""

from django.contrib import admin
from .models import ResumeTemplate


@admin.register(ResumeTemplate)
class ResumeTemplateAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "category",
        "is_premium",
        "is_active",
        "usage_count",
        "created_at",
    )
    search_fields = ("name", "description")
    list_filter = ("category", "is_premium", "is_active")
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("id", "usage_count", "created_at", "updated_at")
    ordering = ("-usage_count", "name")
