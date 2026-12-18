"""
Resume models for ResumeForge.
"""

import uuid
from django.db import models
from django.conf import settings
from apps.common.models import SoftDeleteMixin


class Resume(SoftDeleteMixin):
    """Resume model for storing parsed and structured resume data."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="resumes")
    title = models.CharField(max_length=200)
    file = models.FileField(upload_to="resumes/%Y/%m/", blank=True, null=True)
    original_filename = models.CharField(max_length=255, blank=True, default="")
    raw_text = models.TextField(blank=True, default="")
    parsed_data = models.JSONField(default=dict, blank=True)
    template_id = models.CharField(max_length=100, blank=True, default="default")
    status = models.CharField(
        max_length=20,
        choices=[
            ("draft", "Draft"),
            ("active", "Active"),
            ("archived", "Archived"),
        ],
        default="draft",
    )
    target_role = models.CharField(max_length=200, blank=True, default="")
    target_industry = models.CharField(max_length=200, blank=True, default="")
    version = models.IntegerField(default=1)
    is_public = models.BooleanField(default=False)
    public_token = models.CharField(max_length=100, unique=True, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "resumes"
        verbose_name = "resume"
        verbose_name_plural = "resumes"
        ordering = ["-updated_at"]
        indexes = [
            models.Index(fields=["user", "status", "-updated_at"]),
            models.Index(fields=["user", "template_id"]),
        ]

    def __str__(self) -> str:
        return f"{self.title} - {self.user.email}"

    def save(self, *args, **kwargs) -> None:
        if not self.public_token and self.is_public:
            self.public_token = str(uuid.uuid4()).replace("-", "")[:16]
        super().save(*args, **kwargs)


class ResumeSection(models.Model):
    """Individual section of a resume."""

    SECTION_TYPES = [
        ("personal_info", "Personal Information"),
        ("summary", "Professional Summary"),
        ("experience", "Work Experience"),
        ("education", "Education"),
        ("skills", "Skills"),
        ("projects", "Projects"),
        ("certifications", "Certifications"),
        ("languages", "Languages"),
        ("awards", "Awards"),
        ("custom", "Custom Section"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    resume = models.ForeignKey(Resume, on_delete=models.CASCADE, related_name="sections")
    section_type = models.CharField(max_length=50, choices=SECTION_TYPES)
    title = models.CharField(max_length=200)
    content = models.JSONField(default=dict, blank=True)
    order = models.IntegerField(default=0)
    is_visible = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "resume_sections"
        verbose_name = "resume section"
        verbose_name_plural = "resume sections"
        ordering = ["order"]

    def __str__(self) -> str:
        return f"{self.title} - {self.resume.title}"


class ResumeVersion(models.Model):
    """Version history for resumes."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    resume = models.ForeignKey(Resume, on_delete=models.CASCADE, related_name="versions")
    version_number = models.IntegerField()
    snapshot = models.JSONField(default=dict)
    change_notes = models.TextField(blank=True, default="")
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "resume_versions"
        verbose_name = "resume version"
        verbose_name_plural = "resume versions"
        ordering = ["-version_number"]
        unique_together = ["resume", "version_number"]

    def __str__(self) -> str:
        return f"{self.resume.title} v{self.version_number}"
