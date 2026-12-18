"""
Job tracker models for ResumeForge.
"""

import uuid
from django.db import models
from django.conf import settings


class Job(models.Model):
    """Job posting model."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="jobs")
    title = models.CharField(max_length=300)
    company = models.CharField(max_length=200)
    location = models.CharField(max_length=200, blank=True, default="")
    is_remote = models.BooleanField(default=False)
    url = models.URLField(max_length=1000, blank=True, default="")
    description = models.TextField(blank=True, default="")
    requirements = models.JSONField(default=list, blank=True)
    salary_min = models.IntegerField(null=True, blank=True)
    salary_max = models.IntegerField(null=True, blank=True)
    salary_currency = models.CharField(max_length=3, default="USD")
    status = models.CharField(
        max_length=20,
        choices=[
            ("saved", "Saved"),
            ("applied", "Applied"),
            ("interviewing", "Interviewing"),
            ("offer", "Offer"),
            ("rejected", "Rejected"),
            ("accepted", "Accepted"),
            ("declined", "Declined"),
        ],
        default="saved",
    )
    applied_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True, default="")
    resume = models.ForeignKey("resumes.Resume", on_delete=models.SET_NULL, null=True, blank=True, related_name="job_applications")
    cover_letter = models.ForeignKey("analysis.CoverLetter", on_delete=models.SET_NULL, null=True, blank=True, related_name="job_applications")
    priority = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "jobs"
        verbose_name = "job"
        verbose_name_plural = "jobs"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
        ]

    def __str__(self) -> str:
        return f"{self.title} at {self.company}"


class JobActivity(models.Model):
    """Track activities for a job application."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="activities")
    activity_type = models.CharField(
        max_length=50,
        choices=[
            ("status_change", "Status Change"),
            ("note_added", "Note Added"),
            ("resume_sent", "Resume Sent"),
            ("interview_scheduled", "Interview Scheduled"),
            ("follow_up", "Follow Up"),
            ("offer_received", "Offer Received"),
        ],
    )
    description = models.TextField()
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "job_activities"
        verbose_name = "job activity"
        verbose_name_plural = "job activities"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.activity_type} - {self.job.title}"
