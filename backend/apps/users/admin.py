"""
Admin configuration for users app.
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, UserActivity, PasswordResetToken


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("email", "first_name", "last_name", "subscription_tier", "credits_remaining", "is_active", "created_at")
    search_fields = ("email", "first_name", "last_name", "username")
    list_filter = ("subscription_tier", "is_active", "is_staff", "created_at")
    ordering = ("-created_at",)
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Profile Info", {"fields": ("avatar_url", "bio", "job_title", "company", "location")}),
        ("Social Links", {"fields": ("linkedin_url", "portfolio_url", "github_username")}),
        ("Subscription", {"fields": ("subscription_tier", "credits_remaining")}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ("Extra Info", {"fields": ("email",)}),
    )


@admin.register(UserActivity)
class UserActivityAdmin(admin.ModelAdmin):
    list_display = ("user", "activity_type", "created_at")
    search_fields = ("user__email",)
    list_filter = ("activity_type", "created_at")
    readonly_fields = ("id", "created_at")
    ordering = ("-created_at",)


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    list_display = ("user", "email", "token", "is_used", "attempts", "expires_at", "created_at")
    search_fields = ("user__email", "email", "token")
    list_filter = ("is_used", "created_at")
    readonly_fields = ("id", "created_at")
    ordering = ("-created_at",)
