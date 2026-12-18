"""
User models for ResumeForge.
"""

import uuid
import secrets
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    """Custom user model."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]
    avatar_url = models.URLField(max_length=500, blank=True, default="")
    bio = models.TextField(max_length=1000, blank=True, default="")
    job_title = models.CharField(max_length=200, blank=True, default="")
    company = models.CharField(max_length=200, blank=True, default="")
    location = models.CharField(max_length=200, blank=True, default="")
    linkedin_url = models.URLField(max_length=500, blank=True, default="")
    portfolio_url = models.URLField(max_length=500, blank=True, default="")
    github_username = models.CharField(max_length=100, blank=True, default="")
    subscription_tier = models.CharField(
        max_length=20,
        choices=[
            ("free", "Free"),
            ("pro", "Pro"),
            ("enterprise", "Enterprise"),
        ],
        default="free",
    )
    credits_remaining = models.IntegerField(default=10)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "users"
        verbose_name = "user"
        verbose_name_plural = "users"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.email

    @property
    def full_name(self) -> str:
        """Return the full name of the user."""
        return f"{self.first_name} {self.last_name}".strip()

    @property
    def is_pro(self) -> bool:
        """Check if user has pro subscription."""
        return self.subscription_tier in ("pro", "enterprise")

    def has_credits(self, amount: int = 1) -> bool:
        """Check if user has enough credits."""
        return self.credits_remaining >= amount

    def use_credits(self, amount: int = 1) -> None:
        """Deduct credits from user."""
        if not self.has_credits(amount):
            raise ValueError("Insufficient credits")
        self.credits_remaining -= amount
        self.save(update_fields=["credits_remaining"])


class UserActivity(models.Model):
    """Track user activity for analytics."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="activities")
    activity_type = models.CharField(
        max_length=50,
        choices=[
            ("resume_upload", "Resume Upload"),
            ("resume_analysis", "Resume Analysis"),
            ("bullet_generation", "Bullet Generation"),
            ("cover_letter", "Cover Letter Generation"),
            ("portfolio_view", "Portfolio View"),
            ("interview_practice", "Interview Practice"),
        ],
    )
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "user_activities"
        verbose_name = "user activity"
        verbose_name_plural = "user activities"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.user.email} - {self.activity_type}"


class PasswordResetToken(models.Model):
    """Store password reset tokens with expiry."""

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="password_reset_tokens")
    email = models.EmailField()
    token = models.CharField(max_length=6, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
    used_at = models.DateTimeField(null=True, blank=True)
    attempts = models.IntegerField(default=0)

    def is_valid(self):
        """Check if token is still valid."""
        if self.is_used:
            return False
        if timezone.now() > self.expires_at:
            return False
        if self.attempts >= 5:
            return False
        return True

    def mark_used(self):
        """Mark token as used."""
        self.is_used = True
        self.used_at = timezone.now()
        self.save()

    def increment_attempts(self):
        """Increment attempt counter."""
        self.attempts += 1
        self.save()

    @staticmethod
    def generate_token():
        """Generate a cryptographically secure 6-digit code."""
        return "".join(secrets.choice("0123456789") for _ in range(6))

    def __str__(self):
        return f"{self.user.username} - Password Reset Token"

    class Meta:
        db_table = "password_reset_tokens"
        verbose_name = "password reset token"
        verbose_name_plural = "password reset tokens"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "-created_at"]),
            models.Index(fields=["token"]),
        ]
