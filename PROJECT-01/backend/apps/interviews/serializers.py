"""
Interview coach serializers for ResumeForge.
"""

from rest_framework import serializers
from .models import InterviewSession, InterviewQuestion, InterviewFeedback


class InterviewQuestionSerializer(serializers.ModelSerializer):
    """Serializer for InterviewQuestion model."""

    class Meta:
        model = InterviewQuestion
        fields = [
            "id", "question_type", "question_text", "expected_points",
            "answer", "ai_evaluation", "score", "time_spent_seconds",
            "order", "created_at",
        ]
        read_only_fields = ["id", "ai_evaluation", "score", "created_at"]


class InterviewQuestionCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating interview questions."""

    class Meta:
        model = InterviewQuestion
        fields = ["id", "question_type", "question_text", "expected_points"]
        read_only_fields = ["id"]


class InterviewFeedbackSerializer(serializers.ModelSerializer):
    """Serializer for InterviewFeedback model."""

    class Meta:
        model = InterviewFeedback
        fields = [
            "id", "overall_score", "communication_score", "technical_score",
            "problem_solving_score", "confidence_score", "strengths",
            "areas_for_improvement", "recommendations", "suggested_resources",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class InterviewSessionListSerializer(serializers.ModelSerializer):
    """Serializer for listing interview sessions."""

    question_count = serializers.SerializerMethodField()

    class Meta:
        model = InterviewSession
        fields = [
            "id", "title", "job_title", "company", "difficulty",
            "question_count", "score", "is_completed", "duration_seconds",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "score", "is_completed", "created_at", "updated_at"]

    def get_question_count(self, obj: InterviewSession) -> int:
        """Get the count of questions."""
        return obj.questions.count()


class InterviewSessionDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for InterviewSession model."""

    questions = InterviewQuestionSerializer(many=True, read_only=True)
    detailed_feedback = InterviewFeedbackSerializer(read_only=True)

    class Meta:
        model = InterviewSession
        fields = [
            "id", "title", "job_title", "company", "difficulty",
            "questions", "question_count", "score", "feedback",
            "detailed_feedback", "is_completed", "duration_seconds",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "score", "is_completed", "created_at", "updated_at"]


class InterviewSessionCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating interview sessions."""

    class Meta:
        model = InterviewSession
        fields = ["id", "title", "job_title", "company", "difficulty"]
        read_only_fields = ["id"]

    def create(self, validated_data: dict) -> InterviewSession:
        """Create a new interview session."""
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)


class AnswerSubmitSerializer(serializers.Serializer):
    """Serializer for submitting an answer."""

    answer = serializers.CharField(required=True)
    time_spent_seconds = serializers.IntegerField(required=False, default=0)


class GenerateQuestionsSerializer(serializers.Serializer):
    """Serializer for generating interview questions."""

    job_title = serializers.CharField(required=True)
    company = serializers.CharField(required=False, default="")
    job_description = serializers.CharField(required=False, default="")
    question_count = serializers.IntegerField(required=False, default=5)
    question_types = serializers.ListField(
        child=serializers.ChoiceField(choices=["behavioral", "technical", "situational", "case_study", "culture_fit"]),
        required=False,
        default=["behavioral", "technical"],
    )
