"""
Admin configuration for portfolios app.
"""

from django.contrib import admin
from .models import Portfolio, PortfolioSection, PortfolioAnalytics


@admin.register(Portfolio)
class PortfolioAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "template_id", "is_published", "view_count", "created_at")
    search_fields = ("title", "user__email", "slug")
    list_filter = ("is_published", "template_id", "created_at")
    readonly_fields = ("id", "view_count", "created_at", "updated_at")
    prepopulated_fields = {"slug": ("title",)}
    ordering = ("-created_at",)


@admin.register(PortfolioSection)
class PortfolioSectionAdmin(admin.ModelAdmin):
    list_display = ("title", "portfolio", "section_type", "order", "is_visible")
    search_fields = ("title", "portfolio__title")
    list_filter = ("section_type", "is_visible")
    ordering = ("order",)


@admin.register(PortfolioAnalytics)
class PortfolioAnalyticsAdmin(admin.ModelAdmin):
    list_display = ("portfolio", "page_views", "unique_visitors", "bounce_rate", "date")
    list_filter = ("date",)
    readonly_fields = ("id", "created_at")
    ordering = ("-date",)
