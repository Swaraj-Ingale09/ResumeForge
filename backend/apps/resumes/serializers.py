"""
Resume serializers for ResumeForge.
"""

from rest_framework import serializers
from .models import Resume, ResumeSection, ResumeVersion


class ResumeSectionSerializer(serializers.ModelSerializer):
    """Serializer for ResumeSection model."""

    class Meta:
        model = ResumeSection
        fields = [
            "id", "section_type", "title", "content",
            "order", "is_visible", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class ResumeVersionSerializer(serializers.ModelSerializer):
    """Serializer for ResumeVersion model."""

    class Meta:
        model = ResumeVersion
        fields = ["id", "version_number", "snapshot", "change_notes", "created_at"]
        read_only_fields = ["id", "created_at"]


class ResumeListSerializer(serializers.ModelSerializer):
    """Serializer for listing resumes."""

    section_count = serializers.SerializerMethodField()

    class Meta:
        model = Resume
        fields = [
            "id", "title", "status", "target_role", "target_industry",
            "version", "is_public", "section_count",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_section_count(self, obj: Resume) -> int:
        """Get the count of sections in the resume."""
        return obj.sections.count()


class ResumeDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for Resume model."""

    sections = ResumeSectionSerializer(many=True, read_only=True)
    versions = ResumeVersionSerializer(many=True, read_only=True)
    parsed_data = serializers.JSONField()

    class Meta:
        model = Resume
        fields = [
            "id", "title", "file", "original_filename", "raw_text",
            "parsed_data", "template_id", "status", "target_role",
            "target_industry", "version", "is_public", "public_token",
            "sections", "versions",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "version", "public_token", "created_at", "updated_at"]


class ResumeCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating resumes."""

    class Meta:
        model = Resume
        fields = [
            "id", "title", "file", "target_role", "target_industry",
            "template_id", "status",
        ]
        read_only_fields = ["id"]

    def create(self, validated_data: dict) -> Resume:
        """Create a new resume."""
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)


class ResumeUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating resumes."""

    class Meta:
        model = Resume
        fields = [
            "id", "title", "parsed_data", "template_id", "status",
            "target_role", "target_industry", "is_public",
        ]
        read_only_fields = ["id"]
