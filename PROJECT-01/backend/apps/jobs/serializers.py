"""
Job tracker serializers for ResumeForge.
"""

from rest_framework import serializers
from .models import Job, JobActivity


class JobActivitySerializer(serializers.ModelSerializer):
    """Serializer for JobActivity model."""

    class Meta:
        model = JobActivity
        fields = ["id", "activity_type", "description", "metadata", "created_at"]
        read_only_fields = ["id", "created_at"]


class JobListSerializer(serializers.ModelSerializer):
    """Serializer for listing jobs."""

    activity_count = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            "id", "title", "company", "location", "is_remote",
            "url", "status", "salary_min", "salary_max", "salary_currency",
            "applied_at", "priority", "activity_count",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_activity_count(self, obj: Job) -> int:
        """Get the count of activities."""
        return obj.activities.count()


class JobDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for Job model."""

    activities = JobActivitySerializer(many=True, read_only=True)

    class Meta:
        model = Job
        fields = [
            "id", "title", "company", "location", "is_remote",
            "url", "description", "requirements", "salary_min", "salary_max",
            "salary_currency", "status", "applied_at", "notes",
            "resume", "cover_letter", "priority",
            "activities", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class JobCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating jobs."""

    class Meta:
        model = Job
        fields = [
            "id", "title", "company", "location", "is_remote",
            "url", "description", "requirements", "salary_min", "salary_max",
            "salary_currency", "notes", "resume", "cover_letter", "priority",
        ]
        read_only_fields = ["id"]

    def create(self, validated_data: dict) -> Job:
        """Create a new job."""
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)


class JobUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating jobs."""

    class Meta:
        model = Job
        fields = [
            "id", "title", "company", "location", "is_remote",
            "url", "description", "requirements", "salary_min", "salary_max",
            "salary_currency", "status", "applied_at", "notes",
            "resume", "cover_letter", "priority",
        ]
        read_only_fields = ["id"]


class JobStatsSerializer(serializers.Serializer):
    """Serializer for job statistics."""

    total = serializers.IntegerField()
    by_status = serializers.DictField()
    recent_activity = JobActivitySerializer(many=True)
