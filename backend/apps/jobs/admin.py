"""
Admin configuration for jobs app.
"""

from django.contrib import admin
from .models import Job, JobActivity


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ("title", "company", "location", "status", "priority", "is_remote", "created_at")
    search_fields = ("title", "company", "location")
    list_filter = ("status", "is_remote", "created_at")
    readonly_fields = ("id", "created_at", "updated_at")
    ordering = ("-created_at",)


@admin.register(JobActivity)
class JobActivityAdmin(admin.ModelAdmin):
    list_display = ("job", "activity_type", "created_at")
    search_fields = ("job__title",)
    list_filter = ("activity_type", "created_at")
    readonly_fields = ("id", "created_at")
    ordering = ("-created_at",)
