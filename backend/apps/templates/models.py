"""
Resume Template models for ResumeForge.
"""

import uuid
from django.db import models


class ResumeTemplate(models.Model):
    """Professional resume template with layout, styling, and section config."""

    CATEGORY_CHOICES = [
        ("professional", "Professional"),
        ("modern", "Modern"),
        ("creative", "Creative"),
        ("minimal", "Minimal"),
        ("executive", "Executive"),
        ("technical", "Technical"),
        ("academic", "Academic"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True, max_length=120)
    description = models.TextField(blank=True, default="")
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    thumbnail_url = models.URLField(blank=True, default="")
    preview_html = models.TextField(
        help_text="HTML preview of the template",
        default="",
    )
    css_styles = models.TextField(
        help_text="CSS styles for this template",
        default="",
    )
    layout_config = models.JSONField(
        default=dict,
        help_text="Section order, columns, spacing",
    )
    color_scheme = models.JSONField(
        default=dict,
        help_text="Primary, secondary, accent colors",
    )
    is_premium = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    usage_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-usage_count", "name"]
        verbose_name = "Resume Template"
        verbose_name_plural = "Resume Templates"

    def __str__(self) -> str:
        return f"{self.name} ({self.get_category_display()})"
