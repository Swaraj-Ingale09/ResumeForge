"""
Market Intelligence models for ResumeForge.
Database models for salary trends, skill demand, and market data.
"""

import uuid
from django.db import models
from django.utils import timezone


class SalaryTrend(models.Model):
    """Salary trends by role, location, and experience level."""
    
    EXPERIENCE_LEVELS = [
        ("entry", "Entry Level"),
        ("mid", "Mid Level"),
        ("senior", "Senior"),
        ("lead", "Lead/Manager"),
        ("director", "Director"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    role_title = models.CharField(max_length=200, db_index=True)
    location = models.CharField(max_length=200, db_index=True)
    experience_level = models.CharField(
        max_length=50,
        choices=EXPERIENCE_LEVELS,
        db_index=True
    )
    salary_min = models.IntegerField(default=0)
    salary_max = models.IntegerField(default=0)
    salary_median = models.IntegerField(default=0)
    salary_mean = models.IntegerField(default=0)
    percentile_data = models.JSONField(default=dict, blank=True)  # p25, p50, p75, p90
    currency = models.CharField(max_length=3, default="USD")
    data_source = models.CharField(max_length=100)  # e.g., "levels.fyi", "glassdoor"
    sample_size = models.IntegerField(default=0)
    last_updated = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "market_salary_trends"
        verbose_name = "Salary Trend"
        verbose_name_plural = "Salary Trends"
        ordering = ["-last_updated"]
        indexes = [
            models.Index(fields=["role_title", "location", "experience_level"]),
            models.Index(fields=["-last_updated"]),
        ]

    def __str__(self) -> str:
        return f"{self.role_title} - {self.location} ({self.experience_level}): ${self.salary_median:,}"


class SkillDemand(models.Model):
    """In-demand skills for specific roles."""
    
    DEMAND_LEVELS = [
        ("high", "High"),
        ("medium", "Medium"),
        ("low", "Low"),
    ]
    
    TREND_DIRECTIONS = [
        ("up", "Trending Up ↑"),
        ("down", "Trending Down ↓"),
        ("stable", "Stable →"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    skill_name = models.CharField(max_length=200, db_index=True)
    skill_category = models.CharField(max_length=100)  # e.g., "Programming Languages", "Frameworks"
    role_title = models.CharField(max_length=200, db_index=True)
    demand_level = models.CharField(max_length=50, choices=DEMAND_LEVELS)
    trending_direction = models.CharField(max_length=20, choices=TREND_DIRECTIONS)
    growth_rate = models.FloatField(default=0.0)  # Year-over-year growth percentage
    salary_impact = models.IntegerField(default=0)  # +/- USD per year if skill present
    time_to_hire_impact = models.FloatField(default=0.0)  # % faster to hire with skill
    job_posting_count = models.IntegerField(default=0)
    data_source = models.CharField(max_length=100)
    last_updated = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "market_skill_demand"
        verbose_name = "Skill Demand"
        verbose_name_plural = "Skill Demands"
        ordering = ["-salary_impact", "-growth_rate"]
        indexes = [
            models.Index(fields=["skill_name", "role_title"]),
            models.Index(fields=["last_updated"]),
        ]

    def __str__(self) -> str:
        return f"{self.skill_name} for {self.role_title}: {self.demand_level}"


class CompanyInsight(models.Model):
    """Company-specific market insights."""
    
    COMPANY_SIZES = [
        ("startup", "Startup (1-50)"),
        ("small", "Small (51-200)"),
        ("medium", "Medium (201-1000)"),
        ("large", "Large (1000+)"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company_name = models.CharField(max_length=300, unique=True, db_index=True)
    company_size = models.CharField(max_length=50, choices=COMPANY_SIZES, blank=True)
    hiring_velocity = models.FloatField(default=0.0)  # Jobs posted per week
    interview_process_days = models.FloatField(default=0.0)  # Average days to offer
    employee_satisfaction_score = models.FloatField(default=0.0)  # 0-5 scale
    top_asked_questions = models.JSONField(default=list, blank=True)
    tech_stack = models.JSONField(default=list, blank=True)
    average_salary = models.IntegerField(default=0, blank=True)
    website_url = models.URLField(max_length=500, blank=True)
    industry = models.CharField(max_length=100, blank=True)
    data_source = models.CharField(max_length=100)
    last_updated = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "market_company_insights"
        verbose_name = "Company Insight"
        verbose_name_plural = "Company Insights"
        ordering = ["-last_updated"]
        indexes = [
            models.Index(fields=["company_name"]),
            models.Index(fields=["-last_updated"]),
        ]

    def __str__(self) -> str:
        return f"{self.company_name} - Satisfaction: {self.employee_satisfaction_score}/5"


class RoleEvolutionPath(models.Model):
    """Career progression paths from one role to another."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    from_role = models.CharField(max_length=200, db_index=True)
    to_role = models.CharField(max_length=200, db_index=True)
    transition_probability = models.FloatField(default=0.0)  # 0-1 scale
    average_salary_jump = models.IntegerField(default=0)  # USD
    required_skills_new = models.JSONField(default=list, blank=True)
    required_skills_existing = models.JSONField(default=list, blank=True)
    average_time_to_transition = models.IntegerField(default=0)  # Months
    difficulty_score = models.FloatField(default=0.0)  # 1-10 scale
    success_rate = models.FloatField(default=0.0)  # 0-1 scale
    data_source = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "role_evolution_paths"
        verbose_name = "Role Evolution Path"
        verbose_name_plural = "Role Evolution Paths"
        ordering = ["-transition_probability"]
        indexes = [
            models.Index(fields=["from_role", "to_role"]),
        ]
        unique_together = [("from_role", "to_role")]

    def __str__(self) -> str:
        return f"{self.from_role} → {self.to_role} ({self.transition_probability*100:.0f}%)"


class UserMarketAnalysis(models.Model):
    """Cache market analysis results for users to avoid repeated calculations."""
    
    from django.conf import settings

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="market_analyses"
    )
    target_role = models.CharField(max_length=200)
    location = models.CharField(max_length=200)
    skills = models.JSONField(default=list)  # User's skills
    analysis_result = models.JSONField(default=dict)  # Cached analysis result
    calculated_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(default=timezone.now)  # Cache expiration

    class Meta:
        db_table = "user_market_analyses"
        verbose_name = "User Market Analysis"
        verbose_name_plural = "User Market Analyses"
        ordering = ["-calculated_at"]
        indexes = [
            models.Index(fields=["user", "-calculated_at"]),
        ]

    def __str__(self) -> str:
        return f"Analysis: {self.target_role} for {self.user.email}"

    def is_valid(self) -> bool:
        """Check if cached analysis is still valid."""
        return timezone.now() < self.expires_at
