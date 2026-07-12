"""
Admin configuration for github_integration app.
"""

from django.contrib import admin
from .models import GitHubProfile, GitHubRepository, GitHubProject


@admin.register(GitHubProfile)
class GitHubProfileAdmin(admin.ModelAdmin):
    list_display = ("username", "user", "public_repos", "followers", "following")
    search_fields = ("username", "user__email")
    list_filter = ("created_at",)
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(GitHubRepository)
class GitHubRepositoryAdmin(admin.ModelAdmin):
    list_display = ("full_name", "language", "stars_count", "forks_count", "is_private", "pushed_at")
    search_fields = ("name", "full_name")
    list_filter = ("language", "is_private", "is_fork")
    readonly_fields = ("id", "created_at", "updated_at")
    ordering = ("-stars_count",)


@admin.register(GitHubProject)
class GitHubProjectAdmin(admin.ModelAdmin):
    list_display = ("custom_title", "user", "repository", "order", "is_featured")
    search_fields = ("custom_title", "user__email")
    list_filter = ("is_featured", "created_at")
    readonly_fields = ("id", "created_at")
    ordering = ("order",)
