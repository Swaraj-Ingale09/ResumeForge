"""
Portfolio builder serializers for ResumeForge.
"""

from rest_framework import serializers
from .models import Portfolio, PortfolioSection, PortfolioAnalytics


class PortfolioSectionSerializer(serializers.ModelSerializer):
    """Serializer for PortfolioSection model."""

    class Meta:
        model = PortfolioSection
        fields = [
            "id", "section_type", "title", "content",
            "order", "is_visible", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class PortfolioAnalyticsSerializer(serializers.ModelSerializer):
    """Serializer for PortfolioAnalytics model."""

    class Meta:
        model = PortfolioAnalytics
        fields = [
            "id", "page_views", "unique_visitors", "average_time_seconds",
            "bounce_rate", "referrer_data", "date",
        ]
        read_only_fields = ["id"]


class PortfolioListSerializer(serializers.ModelSerializer):
    """Serializer for listing portfolios."""

    section_count = serializers.SerializerMethodField()

    class Meta:
        model = Portfolio
        fields = [
            "id", "title", "slug", "description", "template_id",
            "is_published", "view_count", "section_count",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "view_count", "created_at", "updated_at"]

    def get_section_count(self, obj: Portfolio) -> int:
        """Get the count of sections."""
        return obj.sections.count()


class PortfolioDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for Portfolio model."""

    sections = PortfolioSectionSerializer(many=True, read_only=True)
    github_projects = serializers.SerializerMethodField()

    class Meta:
        model = Portfolio
        fields = [
            "id", "title", "slug", "description", "template_id",
            "theme", "custom_css", "custom_domain", "is_published",
            "view_count", "resume", "sections", "github_projects",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "view_count", "created_at", "updated_at"]

    def get_github_projects(self, obj: Portfolio):
        """Get github projects for the portfolio."""
        from apps.github_integration.serializers import GitHubProjectSerializer
        return GitHubProjectSerializer(obj.github_projects.all(), many=True).data


class PortfolioCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating portfolios."""

    class Meta:
        model = Portfolio
        fields = [
            "id", "title", "slug", "description", "template_id",
            "theme", "custom_css", "resume",
        ]
        read_only_fields = ["id"]

    def create(self, validated_data: dict) -> Portfolio:
        """Create a new portfolio."""
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)


class PortfolioPublishSerializer(serializers.Serializer):
    """Serializer for publishing portfolio."""

    publish = serializers.BooleanField(default=True)
