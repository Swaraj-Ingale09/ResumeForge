from rest_framework import serializers
from .models import SkillGapAnalysis, SkillGapProgress, SkillTaxonomy


class SkillGapAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = SkillGapAnalysis
        read_only_fields = [
            "id", "user", "ai_raw_response", "processing_time_ms",
            "created_at", "updated_at",
        ]
        fields = [
            "id", "user", "target_role", "job_description", "resume_snapshot",
            "current_skills", "required_skills", "matched_skills",
            "missing_skills", "nice_to_have_skills", "radar_scores",
            "priority_matrix", "career_trajectory", "market_intelligence",
            "executive_summary", "overall_match", "ai_raw_response",
            "processing_time_ms", "created_at", "updated_at",
        ]


class SkillGapAnalysisListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    class Meta:
        model = SkillGapAnalysis
        fields = [
            "id", "target_role", "overall_match", "created_at",
        ]


class SkillGapProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = SkillGapProgress
        read_only_fields = ["id", "user", "created_at", "updated_at"]
        fields = [
            "id", "user", "analysis", "skill_name", "category",
            "status", "current_level", "target_level", "hours_invested",
            "notes", "completed_at", "created_at", "updated_at",
        ]


class SkillTaxonomySerializer(serializers.ModelSerializer):
    class Meta:
        model = SkillTaxonomy
        fields = ["id", "name", "aliases", "category", "subcategory",
                  "related_skills", "market_demand", "avg_salary_impact", "trending"]


class ExtractSkillsRequestSerializer(serializers.Serializer):
    source_type = serializers.ChoiceField(choices=["resume", "job_description"])
    content = serializers.CharField()
    target_role = serializers.CharField(required=False, allow_blank=True, default="")


class AnalyzeGapRequestSerializer(serializers.Serializer):
    target_role = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    job_description = serializers.CharField(required=False, allow_blank=True, default="")
    current_skills = serializers.ListField(
        child=serializers.DictField(), required=False, default=list
    )
    resume_data = serializers.DictField(required=False, default=dict)
    analysis_id = serializers.UUIDField(required=False, allow_null=True, default=None)
