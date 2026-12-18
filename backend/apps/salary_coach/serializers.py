"""
Serializers for Salary Negotiation Coach API endpoints.
"""

from rest_framework import serializers
from .models import NegotiationSession, NegotiationScript


class NegotiationScriptSerializer(serializers.ModelSerializer):
    """Serialize negotiation script data."""

    class Meta:
        model = NegotiationScript
        fields = [
            "id",
            "script_type",
            "content",
            "confidence_score",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class NegotiationSessionSerializer(serializers.ModelSerializer):
    """Serialize negotiation session data."""

    scripts = NegotiationScriptSerializer(many=True, read_only=True)

    class Meta:
        model = NegotiationSession
        fields = [
            "id",
            "target_role",
            "target_company",
            "offered_salary",
            "market_data",
            "scripts",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class NegotiationSessionCreateSerializer(serializers.Serializer):
    """Request validation for creating a negotiation session."""

    target_role = serializers.CharField(max_length=200)
    target_company = serializers.CharField(max_length=200)
    offered_salary = serializers.DecimalField(max_digits=12, decimal_places=2)


class NegotiationPracticeSerializer(serializers.Serializer):
    """Request validation for practice mode."""

    user_response = serializers.CharField(max_length=2000)
    script_type = serializers.ChoiceField(
        choices=NegotiationScript.SCRIPT_TYPES,
        required=False,
        default="opening",
    )
