"""
User serializers for ResumeForge.
"""

from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import User, UserActivity


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model."""

    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            "id", "email", "username", "first_name", "last_name", "full_name",
            "avatar_url", "bio", "job_title", "company", "location",
            "linkedin_url", "portfolio_url", "github_username",
            "subscription_tier", "credits_remaining",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "credits_remaining"]


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating users."""

    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["id", "email", "username", "password", "first_name", "last_name"]

    def create(self, validated_data: dict) -> User:
        """Create a new user with encrypted password."""
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    """Detailed user profile serializer."""

    full_name = serializers.ReadOnlyField()
    resume_count = serializers.SerializerMethodField()
    analysis_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id", "email", "username", "first_name", "last_name", "full_name",
            "avatar_url", "bio", "job_title", "company", "location",
            "linkedin_url", "portfolio_url", "github_username",
            "subscription_tier", "credits_remaining",
            "resume_count", "analysis_count",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "credits_remaining"]

    def get_resume_count(self, obj: User) -> int:
        """Get the count of user's resumes."""
        return obj.resumes.count()

    def get_analysis_count(self, obj: User) -> int:
        """Get the count of user's analyses."""
        return obj.analyses.count()


class UserActivitySerializer(serializers.ModelSerializer):
    """Serializer for UserActivity model."""

    class Meta:
        model = UserActivity
        fields = ["id", "activity_type", "metadata", "created_at"]
        read_only_fields = ["id", "created_at"]


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer for changing password."""

    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=8)

    def validate_old_password(self, value: str) -> str:
        """Validate old password."""
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is incorrect")
        return value
