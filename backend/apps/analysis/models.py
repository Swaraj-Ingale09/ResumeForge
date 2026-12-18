"""
Analysis models for ResumeForge.
"""

import uuid
from django.db import models
from django.conf import settings


class ResumeAnalysis(models.Model):
    """Resume analysis results."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="analyses")
    resume = models.ForeignKey("resumes.Resume", on_delete=models.CASCADE, related_name="analyses")
    job_description = models.TextField(blank=True, default="")
    overall_score = models.IntegerField(default=0)
    section_scores = models.JSONField(default=dict, blank=True)
    strengths = models.JSONField(default=list, blank=True)
    weaknesses = models.JSONField(default=list, blank=True)
    recommendations = models.JSONField(default=list, blank=True)
    keyword_analysis = models.JSONField(default=dict, blank=True)
    ats_score = models.IntegerField(default=0)
    formatting_score = models.IntegerField(default=0)
    content_score = models.IntegerField(default=0)
    impact_score = models.IntegerField(default=0)
    analysis_version = models.CharField(max_length=50, default="1.0")
    processing_time_ms = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "resume_analyses"
        verbose_name = "resume analysis"
        verbose_name_plural = "resume analyses"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "created_at"]),
        ]

    def __str__(self) -> str:
        return f"Analysis for {self.resume.title} - Score: {self.overall_score}"


class BulletPoint(models.Model):
    """Generated bullet points for resume."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bullet_points")
    resume = models.ForeignKey("resumes.Resume", on_delete=models.CASCADE, related_name="bullet_points")
    original_text = models.TextField(blank=True, default="")
    enhanced_text = models.TextField()
    category = models.CharField(
        max_length=50,
        choices=[
            ("experience", "Work Experience"),
            ("project", "Project"),
            ("achievement", "Achievement"),
            ("skill", "Skill Demonstration"),
        ],
        default="experience",
    )
    metrics = models.JSONField(default=dict, blank=True)
    keywords = models.JSONField(default=list, blank=True)
    rating = models.IntegerField(default=0)
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "bullet_points"
        verbose_name = "bullet point"
        verbose_name_plural = "bullet points"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Bullet: {self.enhanced_text[:50]}..."


class CoverLetter(models.Model):
    """Generated cover letters."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="cover_letters")
    resume = models.ForeignKey("resumes.Resume", on_delete=models.CASCADE, related_name="cover_letters")
    job_title = models.CharField(max_length=200)
    company_name = models.CharField(max_length=200)
    job_description = models.TextField(blank=True, default="")
    content = models.TextField()
    tone = models.CharField(
        max_length=50,
        choices=[
            ("professional", "Professional"),
            ("enthusiastic", "Enthusiastic"),
            ("concise", "Concise"),
            ("storytelling", "Storytelling"),
        ],
        default="professional",
    )
    word_count = models.IntegerField(default=0)
    is_saved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "cover_letters"
        verbose_name = "cover letter"
        verbose_name_plural = "cover letters"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Cover Letter - {self.company_name}"

    def save(self, *args, **kwargs) -> None:
        self.word_count = len(self.content.split())
        super().save(*args, **kwargs)
