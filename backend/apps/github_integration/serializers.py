"""
GitHub integration serializers for ResumeForge.
"""

from rest_framework import serializers
from .models import GitHubProfile, GitHubRepository, GitHubProject


class GitHubRepositorySerializer(serializers.ModelSerializer):
    """Serializer for GitHubRepository model."""

    class Meta:
        model = GitHubRepository
        fields = [
            "id", "repo_id", "name", "full_name", "description",
            "url", "homepage", "language", "stars_count", "forks_count",
            "watchers_count", "topics", "is_fork", "is_private",
            "created_at", "updated_at", "pushed_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class GitHubProfileSerializer(serializers.ModelSerializer):
    """Serializer for GitHubProfile with nested repos."""

    repositories = GitHubRepositorySerializer(many=True, read_only=True)
    repo_count = serializers.SerializerMethodField()

    class Meta:
        model = GitHubProfile
        fields = [
            "id", "github_id", "username", "display_name", "bio",
            "avatar_url", "profile_url", "blog", "location",
            "public_repos", "public_gists", "followers", "following",
            "repositories", "repo_count",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_repo_count(self, obj: GitHubProfile) -> int:
        return obj.repositories.count()


class GitHubProfileListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for profile list."""

    repo_count = serializers.SerializerMethodField()

    class Meta:
        model = GitHubProfile
        fields = [
            "id", "github_id", "username", "display_name", "bio",
            "avatar_url", "profile_url", "public_repos", "followers",
            "following", "repo_count",
        ]

    def get_repo_count(self, obj: GitHubProfile) -> int:
        return obj.repositories.count()


class GitHubProjectSerializer(serializers.ModelSerializer):
    """Serializer for GitHubProject model."""

    repository = GitHubRepositorySerializer(read_only=True)
    repository_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = GitHubProject
        fields = [
            "id", "repository", "repository_id", "resume",
            "custom_title", "custom_description", "highlights",
            "technologies", "order", "is_featured", "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_repository_id(self, value):
        if not GitHubRepository.objects.filter(id=value).exists():
            raise serializers.ValidationError("Repository not found")
        return value
