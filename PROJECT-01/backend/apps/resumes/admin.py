"""
Admin configuration for resumes app.
"""

from django.contrib import admin
from .models import Resume, ResumeSection, ResumeVersion


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "status", "version", "is_public", "created_at")
    search_fields = ("title", "user__email", "original_filename")
    list_filter = ("status", "is_public", "created_at")
    readonly_fields = ("id", "public_token", "created_at", "updated_at")
    ordering = ("-created_at",)


@admin.register(ResumeSection)
class ResumeSectionAdmin(admin.ModelAdmin):
    list_display = ("title", "resume", "section_type", "order", "is_visible")
    search_fields = ("title", "resume__title")
    list_filter = ("section_type", "is_visible")
    ordering = ("order",)


@admin.register(ResumeVersion)
class ResumeVersionAdmin(admin.ModelAdmin):
    list_display = ("resume", "version_number", "change_notes", "created_at")
    search_fields = ("resume__title",)
    list_filter = ("created_at",)
    readonly_fields = ("id", "snapshot", "created_at")
    ordering = ("-version_number",)
