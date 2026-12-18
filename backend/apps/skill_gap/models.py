import uuid
from django.db import models
from django.conf import settings


class SkillGapAnalysis(models.Model):
    """AI-powered skill gap analysis result."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="skill_gap_analyses",
    )
    target_role = models.CharField(max_length=200)
    job_description = models.TextField(blank=True, default="")
    resume_snapshot = models.JSONField(default=dict, blank=True)

    current_skills = models.JSONField(default=list)
    required_skills = models.JSONField(default=list)
    matched_skills = models.JSONField(default=list)
    missing_skills = models.JSONField(default=list)
    nice_to_have_skills = models.JSONField(default=list)

    radar_scores = models.JSONField(default=dict, blank=True)
    priority_matrix = models.JSONField(default=dict, blank=True)
    career_trajectory = models.JSONField(default=dict, blank=True)
    market_intelligence = models.JSONField(default=dict, blank=True)
    executive_summary = models.TextField(blank=True, default="")
    overall_match = models.IntegerField(default=0)

    ai_raw_response = models.JSONField(default=dict, blank=True)
    processing_time_ms = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "skill_gap_analyses"
        verbose_name = "skill gap analysis"
        verbose_name_plural = "skill gap analyses"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "created_at"]),
            models.Index(fields=["user", "target_role"]),
        ]

    def __str__(self):
        return f"{self.user} → {self.target_role} ({self.overall_match}%)"


class SkillGapProgress(models.Model):
    """Track learning progress for a skill from a gap analysis."""

    STATUS_CHOICES = [
        ("not_started", "Not Started"),
        ("in_progress", "In Progress"),
        ("completed", "Completed"),
        ("verified", "Verified"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="skill_progress",
    )
    analysis = models.ForeignKey(
        SkillGapAnalysis,
        on_delete=models.CASCADE,
        related_name="progress_items",
        null=True,
        blank=True,
    )
    skill_name = models.CharField(max_length=150)
    category = models.CharField(max_length=100, blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="not_started")
    current_level = models.CharField(max_length=20, blank=True, default="")
    target_level = models.CharField(max_length=20, blank=True, default="")
    hours_invested = models.DecimalField(max_digits=5, decimal_places=1, default=0)
    notes = models.TextField(blank=True, default="")
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "skill_gap_progress"
        verbose_name = "skill gap progress"
        verbose_name_plural = "skill gap progress items"
        ordering = ["-updated_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
            models.Index(fields=["user", "skill_name"]),
        ]
        unique_together = ["user", "skill_name", "analysis"]

    def __str__(self):
        return f"{self.skill_name} ({self.status}) — {self.user}"


class SkillTaxonomy(models.Model):
    """Global skill taxonomy with aliases and relationships."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=150, unique=True)
    aliases = models.JSONField(default=list, blank=True)
    category = models.CharField(max_length=100)
    subcategory = models.CharField(max_length=100, blank=True, default="")
    related_skills = models.JSONField(default=list, blank=True)
    market_demand = models.IntegerField(default=50, help_text="0-100 demand score")
    avg_salary_impact = models.CharField(max_length=50, blank=True, default="")
    trending = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "skill_taxonomy"
        verbose_name = "skill taxonomy"
        verbose_name_plural = "skill taxonomy entries"
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.category})"
