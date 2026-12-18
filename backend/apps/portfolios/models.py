"""
Portfolio builder models for ResumeForge.
"""

import uuid
from django.db import models
from django.conf import settings


class Portfolio(models.Model):
    """Portfolio model."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="portfolios")
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True)
    description = models.TextField(blank=True, default="")
    template_id = models.CharField(max_length=100, default="default")
    theme = models.JSONField(default=dict, blank=True)
    custom_css = models.TextField(blank=True, default="")
    custom_domain = models.CharField(max_length=200, blank=True, default="")
    is_published = models.BooleanField(default=False)
    view_count = models.IntegerField(default=0)
    resume = models.ForeignKey("resumes.Resume", on_delete=models.SET_NULL, null=True, blank=True, related_name="portfolios")
    github_projects = models.ManyToManyField("github_integration.GitHubProject", blank=True, related_name="portfolios")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "portfolios"
        verbose_name = "portfolio"
        verbose_name_plural = "portfolios"
        ordering = ["-updated_at"]
        indexes = [
            models.Index(fields=["user", "is_published"]),
        ]

    def __str__(self) -> str:
        return f"{self.title} - {self.user.email}"

    def increment_views(self) -> None:
        """Increment view count."""
        self.view_count += 1
        self.save(update_fields=["view_count"])


class PortfolioSection(models.Model):
    """Portfolio section model."""

    SECTION_TYPES = [
        ("hero", "Hero Section"),
        ("about", "About Me"),
        ("projects", "Projects"),
        ("experience", "Experience"),
        ("skills", "Skills"),
        ("contact", "Contact"),
        ("custom", "Custom Section"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    portfolio = models.ForeignKey(Portfolio, on_delete=models.CASCADE, related_name="sections")
    section_type = models.CharField(max_length=50, choices=SECTION_TYPES)
    title = models.CharField(max_length=200)
    content = models.JSONField(default=dict, blank=True)
    order = models.IntegerField(default=0)
    is_visible = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "portfolio_sections"
        verbose_name = "portfolio section"
        verbose_name_plural = "portfolio sections"
        ordering = ["order"]

    def __str__(self) -> str:
        return f"{self.title} - {self.portfolio.title}"


class PortfolioAnalytics(models.Model):
    """Portfolio analytics tracking."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    portfolio = models.ForeignKey(Portfolio, on_delete=models.CASCADE, related_name="analytics")
    page_views = models.IntegerField(default=0)
    unique_visitors = models.IntegerField(default=0)
    average_time_seconds = models.IntegerField(default=0)
    bounce_rate = models.FloatField(default=0.0)
    referrer_data = models.JSONField(default=dict, blank=True)
    date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "portfolio_analytics"
        verbose_name = "portfolio analytics"
        verbose_name_plural = "portfolio analytics"
        ordering = ["-date"]
        unique_together = ["portfolio", "date"]

    def __str__(self) -> str:
        return f"{self.portfolio.title} - {self.date}"
