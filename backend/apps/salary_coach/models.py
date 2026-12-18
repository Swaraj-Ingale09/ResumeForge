"""
Salary Negotiation Coach models for ResumeForge.
"""

import uuid
from django.db import models
from django.conf import settings


class NegotiationSession(models.Model):
    """A salary negotiation session for a specific role/company offer."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="negotiation_sessions",
    )
    target_role = models.CharField(max_length=200)
    target_company = models.CharField(max_length=200)
    offered_salary = models.DecimalField(max_digits=12, decimal_places=2)
    market_data = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "negotiation_sessions"
        verbose_name = "Negotiation Session"
        verbose_name_plural = "Negotiation Sessions"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.target_role} @ {self.target_company} - ${self.offered_salary}"


class NegotiationScript(models.Model):
    """A generated negotiation script for a session."""

    SCRIPT_TYPES = [
        ("opening", "Opening Pitch"),
        ("counter", "Counter Offer"),
        ("closing", "Closing"),
        ("objection_handling", "Objection Handling"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.ForeignKey(
        NegotiationSession,
        on_delete=models.CASCADE,
        related_name="scripts",
    )
    script_type = models.CharField(max_length=50, choices=SCRIPT_TYPES)
    content = models.TextField()
    confidence_score = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "negotiation_scripts"
        verbose_name = "Negotiation Script"
        verbose_name_plural = "Negotiation Scripts"
        ordering = ["script_type"]

    def __str__(self) -> str:
        return f"{self.get_script_type_display()} - {self.session}"
