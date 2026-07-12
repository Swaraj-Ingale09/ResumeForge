"""
Analysis serializers for ResumeForge.
"""

from rest_framework import serializers
from .models import ResumeAnalysis, BulletPoint, CoverLetter


class ResumeAnalysisSerializer(serializers.ModelSerializer):
    """Serializer for ResumeAnalysis model."""

    class Meta:
        model = ResumeAnalysis
        fields = [
            "id", "resume", "job_description", "overall_score",
            "section_scores", "strengths", "weaknesses",
            "recommendations", "keyword_analysis",
            "ats_score", "formatting_score", "content_score", "impact_score",
            "analysis_version", "processing_time_ms", "created_at",
        ]
        read_only_fields = [
            "id", "overall_score", "section_scores", "strengths", "weaknesses",
            "recommendations", "keyword_analysis",
            "ats_score", "formatting_score", "content_score", "impact_score",
            "analysis_version", "processing_time_ms", "created_at",
        ]


class ResumeAnalysisCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating resume analyses."""

    class Meta:
        model = ResumeAnalysis
        fields = ["id", "resume", "job_description"]
        read_only_fields = ["id"]

    def validate_resume(self, value):
        """Ensure user owns the resume."""
        if value.user != self.context["request"].user:
            raise serializers.ValidationError("You do not own this resume")
        return value


class BulletPointSerializer(serializers.ModelSerializer):
    """Serializer for BulletPoint model."""

    class Meta:
        model = BulletPoint
        fields = [
            "id", "resume", "original_text", "enhanced_text",
            "category", "metrics", "keywords", "rating",
            "is_used", "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class BulletPointCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating bullet points."""

    class Meta:
        model = BulletPoint
        fields = ["id", "resume", "original_text", "category"]
        read_only_fields = ["id"]


class CoverLetterSerializer(serializers.ModelSerializer):
    """Serializer for CoverLetter model."""

    class Meta:
        model = CoverLetter
        fields = [
            "id", "resume", "job_title", "company_name",
            "job_description", "content", "tone",
            "word_count", "is_saved", "created_at",
        ]
        read_only_fields = ["id", "word_count", "created_at"]


class CoverLetterCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating cover letters."""

    class Meta:
        model = CoverLetter
        fields = [
            "id", "resume", "job_title", "company_name",
            "job_description", "tone",
        ]
        read_only_fields = ["id"]


class AnalysisRequestSerializer(serializers.Serializer):
    """Serializer for analysis requests."""

    resume_id = serializers.UUIDField()
    job_description = serializers.CharField(required=False, default="")
    analysis_type = serializers.ChoiceField(
        choices=["full", "ats", "keywords", "content"],
        default="full",
    )
