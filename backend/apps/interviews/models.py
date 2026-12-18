"""
Interview coach models for ResumeForge.
"""

import uuid
from django.db import models
from django.conf import settings


class InterviewSession(models.Model):
    """Interview practice session."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="interview_sessions")
    title = models.CharField(max_length=200)
    job_title = models.CharField(max_length=200, blank=True, default="")
    company = models.CharField(max_length=200, blank=True, default="")
    difficulty = models.CharField(
        max_length=20,
        choices=[
            ("easy", "Easy"),
            ("medium", "Medium"),
            ("hard", "Hard"),
        ],
        default="medium",
    )
    question_count = models.IntegerField(default=0)
    score = models.IntegerField(default=0)
    feedback = models.JSONField(default=dict, blank=True)
    is_completed = models.BooleanField(default=False)
    duration_seconds = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "interview_sessions"
        verbose_name = "interview session"
        verbose_name_plural = "interview sessions"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.title} - {self.user.email}"


class InterviewQuestion(models.Model):
    """Interview question."""

    QUESTION_TYPES = [
        ("behavioral", "Behavioral"),
        ("technical", "Technical"),
        ("situational", "Situational"),
        ("case_study", "Case Study"),
        ("culture_fit", "Culture Fit"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.ForeignKey(InterviewSession, on_delete=models.CASCADE, related_name="questions")
    question_type = models.CharField(max_length=50, choices=QUESTION_TYPES)
    question_text = models.TextField()
    expected_points = models.JSONField(default=list, blank=True)
    answer = models.TextField(blank=True, default="")
    ai_evaluation = models.JSONField(default=dict, blank=True)
    score = models.IntegerField(default=0)
    time_spent_seconds = models.IntegerField(default=0)
    order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "interview_questions"
        verbose_name = "interview question"
        verbose_name_plural = "interview questions"
        ordering = ["order"]

    def __str__(self) -> str:
        return f"Q{self.order}: {self.question_text[:50]}..."


class InterviewFeedback(models.Model):
    """Detailed feedback for an interview session."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.OneToOneField(InterviewSession, on_delete=models.CASCADE, related_name="detailed_feedback")
    overall_score = models.IntegerField(default=0)
    communication_score = models.IntegerField(default=0)
    technical_score = models.IntegerField(default=0)
    problem_solving_score = models.IntegerField(default=0)
    confidence_score = models.IntegerField(default=0)
    strengths = models.JSONField(default=list, blank=True)
    areas_for_improvement = models.JSONField(default=list, blank=True)
    recommendations = models.JSONField(default=list, blank=True)
    suggested_resources = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "interview_feedback"
        verbose_name = "interview feedback"
        verbose_name_plural = "interview feedback"

    def __str__(self) -> str:
        return f"Feedback for {self.session.title}"
