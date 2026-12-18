"""
Resume Template serializers for ResumeForge.
"""

from rest_framework import serializers
from .models import ResumeTemplate


class ResumeTemplateListSerializer(serializers.ModelSerializer):
    """Serializer for listing templates."""

    category_display = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = ResumeTemplate
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "category",
            "category_display",
            "thumbnail_url",
            "is_premium",
            "is_active",
            "usage_count",
            "created_at",
        ]
        read_only_fields = ["id", "usage_count", "created_at"]


class ResumeTemplateDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for a single template."""

    category_display = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = ResumeTemplate
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "category",
            "category_display",
            "thumbnail_url",
            "preview_html",
            "css_styles",
            "layout_config",
            "color_scheme",
            "is_premium",
            "is_active",
            "usage_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "usage_count", "created_at", "updated_at"]


class TemplateApplySerializer(serializers.Serializer):
    """Serializer for applying a template to a resume."""

    resume_id = serializers.UUIDField(required=True, help_text="UUID of the resume to apply this template to")
