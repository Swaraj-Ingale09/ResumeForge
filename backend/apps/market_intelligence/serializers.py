"""
Serializers for Market Intelligence API endpoints.
"""

from rest_framework import serializers
from .models import SalaryTrend, SkillDemand, CompanyInsight, RoleEvolutionPath, UserMarketAnalysis


class SalaryTrendSerializer(serializers.ModelSerializer):
    """Serialize salary trend data."""

    class Meta:
        model = SalaryTrend
        fields = [
            'id',
            'role_title',
            'location',
            'experience_level',
            'salary_min',
            'salary_max',
            'salary_median',
            'salary_mean',
            'percentile_data',
            'currency',
            'sample_size',
            'data_source',
            'last_updated',
        ]
        read_only_fields = ['id', 'last_updated', 'created_at']


class SkillDemandSerializer(serializers.ModelSerializer):
    """Serialize skill demand data."""

    class Meta:
        model = SkillDemand
        fields = [
            'id',
            'skill_name',
            'skill_category',
            'role_title',
            'demand_level',
            'trending_direction',
            'growth_rate',
            'salary_impact',
            'time_to_hire_impact',
            'job_posting_count',
            'data_source',
            'last_updated',
        ]
        read_only_fields = ['id', 'last_updated', 'created_at']


class CompanyInsightSerializer(serializers.ModelSerializer):
    """Serialize company insight data."""

    class Meta:
        model = CompanyInsight
        fields = [
            'id',
            'company_name',
            'company_size',
            'hiring_velocity',
            'interview_process_days',
            'employee_satisfaction_score',
            'top_asked_questions',
            'tech_stack',
            'average_salary',
            'website_url',
            'industry',
            'data_source',
            'last_updated',
        ]
        read_only_fields = ['id', 'last_updated', 'created_at']


class RoleEvolutionPathSerializer(serializers.ModelSerializer):
    """Serialize role evolution path data."""

    class Meta:
        model = RoleEvolutionPath
        fields = [
            'id',
            'from_role',
            'to_role',
            'transition_probability',
            'average_salary_jump',
            'required_skills_new',
            'required_skills_existing',
            'average_time_to_transition',
            'difficulty_score',
            'success_rate',
            'data_source',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserMarketAnalysisSerializer(serializers.ModelSerializer):
    """Serialize user market analysis cache."""

    class Meta:
        model = UserMarketAnalysis
        fields = [
            'id',
            'user',
            'target_role',
            'location',
            'skills',
            'analysis_result',
            'calculated_at',
            'expires_at',
        ]
        read_only_fields = ['id', 'calculated_at']


class MarketPositioningResponseSerializer(serializers.Serializer):
    """Response format for market positioning analysis."""

    match_percentage = serializers.FloatField()
    matched_skills_count = serializers.IntegerField()
    missing_skills_count = serializers.IntegerField()
    salary_range = serializers.DictField()
    salary_ceiling_potential = serializers.IntegerField()
    top_3_missing_skills = serializers.ListField()
    percentile_ranking = serializers.CharField()
    recommendation = serializers.CharField()
    confidence_score = serializers.FloatField(required=False)


class SalaryTrendRequestSerializer(serializers.Serializer):
    """Request validation for salary trends endpoint."""

    role = serializers.CharField(max_length=200, required=True)
    location = serializers.CharField(max_length=200, required=False, default="USA")
    experience = serializers.CharField(
        max_length=50,
        required=False,
        default="mid",
        help_text="entry, mid, senior, lead, director"
    )


class SkillDemandRequestSerializer(serializers.Serializer):
    """Request validation for skill demand endpoint."""

    role = serializers.CharField(max_length=200, required=True)
    location = serializers.CharField(max_length=200, required=False, default=None)
    limit = serializers.IntegerField(required=False, default=20, min_value=1, max_value=50)


class MarketPositioningRequestSerializer(serializers.Serializer):
    """Request validation for market positioning endpoint."""

    skills = serializers.ListField(child=serializers.CharField(), required=True)
    target_role = serializers.CharField(max_length=200, required=True)
    location = serializers.CharField(max_length=200, required=False, default="USA")


class RoleEvolutionRequestSerializer(serializers.Serializer):
    """Request validation for role evolution endpoint."""

    role = serializers.CharField(max_length=200, required=True)
    years_ahead = serializers.IntegerField(required=False, default=5, min_value=1, max_value=20)
