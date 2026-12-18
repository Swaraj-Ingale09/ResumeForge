"""
Django admin configuration for Salary Negotiation Coach app.
"""

from django.contrib import admin
from .models import NegotiationSession, NegotiationScript


class NegotiationScriptInline(admin.TabularInline):
    model = NegotiationScript
    extra = 0
    readonly_fields = ("content", "confidence_score", "created_at")


@admin.register(NegotiationSession)
class NegotiationSessionAdmin(admin.ModelAdmin):
    list_display = (
        "target_role",
        "target_company",
        "offered_salary",
        "user",
        "created_at",
    )
    list_filter = ("created_at",)
    search_fields = ("target_role", "target_company", "user__email")
    readonly_fields = ("id", "market_data", "created_at", "updated_at")
    inlines = [NegotiationScriptInline]
    fieldsets = (
        ("Session Info", {
            "fields": ("id", "user", "target_role", "target_company")
        }),
        ("Offer", {
            "fields": ("offered_salary",)
        }),
        ("Market Data", {
            "fields": ("market_data",)
        }),
        ("Metadata", {
            "fields": ("created_at", "updated_at")
        }),
    )


@admin.register(NegotiationScript)
class NegotiationScriptAdmin(admin.ModelAdmin):
    list_display = ("script_type", "session", "confidence_score", "created_at")
    list_filter = ("script_type", "created_at")
    search_fields = ("session__target_role", "session__target_company")
    readonly_fields = ("id", "created_at")
    fieldsets = (
        ("Script Info", {
            "fields": ("id", "session", "script_type")
        }),
        ("Content", {
            "fields": ("content", "confidence_score")
        }),
        ("Metadata", {
            "fields": ("created_at",)
        }),
    )
