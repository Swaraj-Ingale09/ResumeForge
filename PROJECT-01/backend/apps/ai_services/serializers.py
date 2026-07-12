"""
DRF serializers for AI services API.
"""

from rest_framework import serializers
from apps.ai_services.models import PromptTemplate, AIUsageLog, AIUsageSummary


class PromptTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromptTemplate
        fields = [
            "id", "name", "category", "version", "template", "system_prompt",
            "variables", "is_active", "model_hint", "temperature", "max_tokens",
            "description", "created_by", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class PromptTemplateListSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromptTemplate
        fields = ["id", "name", "category", "version", "is_active", "model_hint"]


class AIUsageLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIUsageLog
        fields = [
            "id", "user", "provider", "model", "task_type", "status",
            "input_tokens", "output_tokens", "total_tokens",
            "estimated_cost_usd", "latency_ms", "ttft_ms",
            "prompt_template", "prompt_version",
            "error_message", "error_code", "retry_count",
            "metadata", "created_at",
        ]
        read_only_fields = fields


class AIUsageLogListSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIUsageLog
        fields = [
            "id", "provider", "model", "task_type", "status",
            "total_tokens", "estimated_cost_usd", "latency_ms", "created_at",
        ]


class AIUsageSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = AIUsageSummary
        fields = [
            "id", "user", "date", "provider", "task_type",
            "call_count", "success_count", "error_count",
            "total_input_tokens", "total_output_tokens", "total_tokens",
            "total_cost_usd", "avg_latency_ms", "p95_latency_ms",
        ]
        read_only_fields = fields


class AIUsageStatsSerializer(serializers.Serializer):
    """Aggregated stats for dashboard display."""
    total_calls = serializers.IntegerField()
    total_tokens = serializers.IntegerField()
    total_cost_usd = serializers.DecimalField(max_digits=10, decimal_places=6)
    success_rate = serializers.FloatField()
    avg_latency_ms = serializers.FloatField()
    top_providers = serializers.ListField(child=serializers.DictField())
    usage_by_task = serializers.ListField(child=serializers.DictField())
