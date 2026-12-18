"""
Audit Logger — immutable record of all AI modifications and validation events.

Every AI write is logged with:
    - Who (user_id)
    - What (resume_id, section affected)
    - When (timestamp)
    - Why (AI operation type)
    - Result (passed/blocked/rolled back)
    - Findings (all validation findings)
    - Before/After snapshots (for rollback verification)

Audit logs are:
    - Append-only (never updated or deleted)
    - Stored in a dedicated DB table
    - Indexed by user_id, resume_id, and created_at for fast queries
"""

from __future__ import annotations

import json
import logging
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from django.db import models
from django.conf import settings
import uuid

logger = logging.getLogger("ai_services.audit")


# ─── Database Model ──────────────────────────────────────────────────────────

class AIModificationLog(models.Model):
    """
    Immutable audit log for all AI-triggered resume modifications.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="ai_modification_logs",
    )
    resume = models.ForeignKey(
        "resumes.Resume",
        on_delete=models.SET_NULL,
        null=True,
        related_name="ai_modification_logs",
    )

    # What happened
    operation = models.CharField(
        max_length=50,
        choices=[
            ("generate_resume", "AI Resume Generation"),
            ("generate_bullets", "AI Bullet Generation"),
            ("generate_summary", "AI Summary Generation"),
            ("generate_cover_letter", "AI Cover Letter"),
            ("ai_rewrite", "AI Content Rewrite"),
            ("ai_enhance", "AI Content Enhancement"),
        ],
    )
    ai_provider = models.CharField(max_length=50, blank=True, default="")
    ai_model = models.CharField(max_length=100, blank=True, default="")

    # Validation outcome
    validation_passed = models.BooleanField(default=False)
    validation_result = models.CharField(
        max_length=20,
        choices=[
            ("passed", "Passed"),
            ("blocked", "Blocked (Critical/High findings)"),
            ("flagged", "Flagged (Medium/Low findings)"),
            ("error", "Validation Error"),
            ("skipped", "Validation Skipped"),
        ],
        default="skipped",
    )
    findings_count = models.IntegerField(default=0)
    critical_findings = models.IntegerField(default=0)
    high_findings = models.IntegerField(default=0)
    medium_findings = models.IntegerField(default=0)
    low_findings = models.IntegerField(default=0)
    findings_detail = models.JSONField(default=list, blank=True)

    # Rollback
    rollback_triggered = models.BooleanField(default=False)
    snapshot_id = models.CharField(max_length=100, blank=True, default="")

    # Data
    sections_modified = models.JSONField(default=list, blank=True)
    before_snapshot = models.JSONField(default=dict, blank=True)
    after_snapshot = models.JSONField(default=dict, blank=True)

    # Metadata
    processing_time_ms = models.IntegerField(default=0)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=500, blank=True, default="")
    metadata = models.JSONField(default=dict, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "ai_modification_logs"
        verbose_name = "AI modification log"
        verbose_name_plural = "AI modification logs"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "-created_at"]),
            models.Index(fields=["resume", "-created_at"]),
            models.Index(fields=["validation_result", "-created_at"]),
            models.Index(fields=["operation", "-created_at"]),
        ]

    def __str__(self) -> str:
        status = "✓" if self.validation_passed else "✗"
        return (
            f"{status} [{self.operation}] resume={self.resume_id} "
            f"user={self.user_id} result={self.validation_result} "
            f"@ {self.created_at.isoformat()}"
        )


# ─── Audit Logger Service ────────────────────────────────────────────────────

class AuditLogger:
    """
    High-level audit logging interface.

    Usage:
        audit = AuditLogger()

        # Log an AI modification attempt
        audit.log_modification(
            user=user,
            resume=resume,
            operation="generate_resume",
            validation_result=pipeline_result,
            before_data=original_data,
            after_data=modified_data,
            sections_modified=["experience", "skills"],
            ai_provider="groq",
            ai_model="llama3",
        )
    """

    def log_modification(
        self,
        user: Any,
        resume: Any,
        operation: str,
        validation_result: Any = None,
        before_data: Optional[Dict[str, Any]] = None,
        after_data: Optional[Dict[str, Any]] = None,
        sections_modified: Optional[List[str]] = None,
        rollback_triggered: bool = False,
        snapshot_id: str = "",
        ai_provider: str = "",
        ai_model: str = "",
        processing_time_ms: int = 0,
        ip_address: Optional[str] = None,
        user_agent: str = "",
        metadata: Optional[Dict[str, Any]] = None,
    ) -> AIModificationLog:
        """Create an audit log entry."""

        # Determine validation outcome
        validation_passed = True
        validation_status = "passed"
        findings_detail = []
        critical = high = medium = low = 0

        if validation_result is not None:
            if hasattr(validation_result, "overall_passed"):
                validation_passed = validation_result.overall_passed
                results = getattr(validation_result, "results", [])

                for r in results:
                    for f in r.findings:
                        finding_dict = {
                            "code": f.code.value if hasattr(f.code, "value") else str(f.code),
                            "severity": f.severity.value if hasattr(f.severity, "value") else str(f.severity),
                            "message": f.message,
                            "field_path": f.field_path,
                            "suggested_fix": f.suggested_fix,
                        }
                        findings_detail.append(finding_dict)

                        if hasattr(f.severity, "value"):
                            sev = f.severity.value
                        else:
                            sev = str(f.severity)

                        if sev == "critical":
                            critical += 1
                        elif sev == "high":
                            high += 1
                        elif sev == "medium":
                            medium += 1
                        elif sev == "low":
                            low += 1

                if not validation_passed:
                    if critical > 0 or high > 0:
                        validation_status = "blocked"
                    else:
                        validation_status = "flagged"
            elif hasattr(validation_result, "passed"):
                validation_passed = validation_result.passed
                if not validation_passed:
                    validation_status = "blocked"

        # Compute sections modified by comparing before/after
        if sections_modified is None and before_data and after_data:
            sections_modified = []
            all_keys = set(list(before_data.keys()) + list(after_data.keys()))
            for key in all_keys:
                before_val = json.dumps(before_data.get(key), sort_keys=True, default=str)
                after_val = json.dumps(after_data.get(key), sort_keys=True, default=str)
                if before_val != after_val:
                    sections_modified.append(key)

        # Create log entry
        log_entry = AIModificationLog(
            user=user,
            resume=resume,
            operation=operation,
            ai_provider=ai_provider,
            ai_model=ai_model,
            validation_passed=validation_passed,
            validation_result=validation_status,
            findings_count=critical + high + medium + low,
            critical_findings=critical,
            high_findings=high,
            medium_findings=medium,
            low_findings=low,
            findings_detail=findings_detail[:100],  # Cap at 100 findings
            rollback_triggered=rollback_triggered,
            snapshot_id=snapshot_id,
            sections_modified=sections_modified or [],
            before_snapshot=before_data or {},
            after_snapshot=after_data or {},
            processing_time_ms=processing_time_ms,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata=metadata or {},
        )

        try:
            log_entry.save()
            logger.info(f"Audit log created: {log_entry.id} — {log_entry}")
        except Exception as e:
            # Audit log failure is CRITICAL — log to stderr as fallback
            logger.critical(f"FAILED TO SAVE AUDIT LOG: {e}")
            logger.critical(
                f"AUDIT EVENT: operation={operation} user={user} "
                f"resume={resume} status={validation_status} "
                f"findings={critical}/{high}/{medium}/{low}"
            )

        return log_entry

    def get_user_history(
        self,
        user_id: str,
        limit: int = 50,
        operation: Optional[str] = None,
        validation_result: Optional[str] = None,
    ) -> List[AIModificationLog]:
        """Query audit logs for a user."""
        qs = AIModificationLog.objects.filter(user_id=user_id)

        if operation:
            qs = qs.filter(operation=operation)
        if validation_result:
            qs = qs.filter(validation_result=validation_result)

        return list(qs[:limit])

    def get_resume_history(self, resume_id: str) -> List[AIModificationLog]:
        """Get full audit trail for a specific resume."""
        return list(
            AIModificationLog.objects.filter(resume_id=resume_id)
            .order_by("-created_at")
        )

    def get_stats(
        self,
        user_id: Optional[str] = None,
        since: Optional[datetime] = None,
    ) -> Dict[str, Any]:
        """Get aggregate statistics."""
        qs = AIModificationLog.objects.all()

        if user_id:
            qs = qs.filter(user_id=user_id)
        if since:
            qs = qs.filter(created_at__gte=since)

        total = qs.count()
        passed = qs.filter(validation_passed=True).count()
        blocked = qs.filter(validation_result="blocked").count()
        rolled_back = qs.filter(rollback_triggered=True).count()

        return {
            "total_modifications": total,
            "passed": passed,
            "blocked": blocked,
            "rolled_back": rolled_back,
            "pass_rate": (passed / total * 100) if total > 0 else 0,
            "block_rate": (blocked / total * 100) if total > 0 else 0,
            "rollback_rate": (rolled_back / total * 100) if total > 0 else 0,
        }
