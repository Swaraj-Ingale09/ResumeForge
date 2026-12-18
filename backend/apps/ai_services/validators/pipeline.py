"""
AI Output Pipeline — zero-trust validation gateway.

This module sits between AIService output and database writes.
Every piece of AI-generated resume data MUST pass through here.

Flow:
    AIService.generate_resume_content()
        ↓
    validate_ai_output()         ← HERE (this module)
        ↓
    [PASS] → Database write + Audit log
    [FAIL] → Rollback + Audit log + Return error to user

This is the single entry point for all AI output validation.
"""

from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional, Tuple

from .base import (
    BaseValidator,
    PipelineResult,
    ValidationError,
    ValidationSeverity,
    ValidatorPipeline,
)
from .skill_validator import SkillWhitelistValidator
from .date_validator import DateIntegrityValidator
from .company_validator import CompanyIntegrityValidator
from .education_validator import EducationIntegrityValidator
from .semantic_validator import SemanticSimilarityValidator
from .rollback import RollbackManager
from .audit import AuditLogger

logger = logging.getLogger("ai_services.pipeline")


# ─── Singleton instances ────────────────────────────────────────────────────

_rollback_manager: Optional[RollbackManager] = None
_audit_logger: Optional[AuditLogger] = None


def get_rollback_manager() -> RollbackManager:
    global _rollback_manager
    if _rollback_manager is None:
        _rollback_manager = RollbackManager(max_snapshots=20)
    return _rollback_manager


def get_audit_logger() -> AuditLogger:
    global _audit_logger
    if _audit_logger is None:
        _audit_logger = AuditLogger()
    return _audit_logger


# ─── Default Pipeline ────────────────────────────────────────────────────────

def _build_default_pipeline() -> ValidatorPipeline:
    """Build the default validation pipeline with all validators in correct order."""
    return ValidatorPipeline([
        SkillWhitelistValidator(),       # 1. Cheapest, most common issues
        DateIntegrityValidator(),         # 2. Date format + chronology
        CompanyIntegrityValidator(),      # 3. Company name checks
        EducationIntegrityValidator(),    # 4. Education credentials
        SemanticSimilarityValidator(),    # 5. Heaviest — runs last
    ])


# ─── Core Validation Functions ──────────────────────────────────────────────

def validate_ai_output(
    data: Dict[str, Any],
    operation: str = "unknown",
    context: Optional[Dict[str, Any]] = None,
    pipeline: Optional[ValidatorPipeline] = None,
) -> PipelineResult:
    """
    Validate AI-generated output against the zero-trust pipeline.

    This is the PRIMARY entry point. Call this for every AI response
    that will be stored in the database or displayed to the user.

    Args:
        data: The AI-generated parsed_data dict
        operation: What AI operation produced this (for audit logging)
        context: Optional context (user_id, resume_id, jd_text, etc.)
        pipeline: Optional custom pipeline (uses default if None)

    Returns:
        PipelineResult with pass/fail, findings, and sanitized data

    Raises:
        ValidationError: If CRITICAL or HIGH findings (data should be rejected)
    """
    context = context or {}
    pipeline = pipeline or _build_default_pipeline()

    logger.info(f"Validating AI output for operation '{operation}' (resume={context.get('resume_id', 'unknown')})")

    result = pipeline.validate(data, context)

    logger.info(
        f"Validation complete: passed={result.overall_passed} "
        f"findings={result.total_findings} blocking={result.blocking_findings} "
        f"time={result.processing_time_ms:.1f}ms"
    )

    return result


def validate_and_save(
    user: Any,
    resume: Any,
    ai_data: Dict[str, Any],
    operation: str,
    context: Optional[Dict[str, Any]] = None,
    pipeline: Optional[ValidatorPipeline] = None,
) -> Tuple[bool, Dict[str, Any], PipelineResult]:
    """
    Validate AI output AND save to resume if valid.

    This is the COMPLETE pipeline: validate → save → audit.

    Args:
        user: The Django User object
        resume: The Resume object
        ai_data: AI-generated parsed_data
        operation: AI operation type
        context: Optional context
        pipeline: Optional custom pipeline

    Returns:
        (success, data, result)
        - success: True if data was validated and saved
        - data: The (potentially restored) data
        - result: Full PipelineResult with all findings
    """
    rollback_mgr = get_rollback_manager()
    audit = get_audit_logger()

    # Step 1: Snapshot current state
    current_data = resume.parsed_data or {}
    snapshot = rollback_mgr.snapshot(
        resume_id=str(resume.id),
        data=current_data,
        source=f"pre_{operation}",
        context=context,
    )

    # Step 2: Validate AI output
    try:
        pipeline_result = validate_ai_output(ai_data, operation, context, pipeline)
    except Exception as e:
        logger.error(f"Validation crashed: {e}")
        # Treat validation crash as a block
        from .base import ValidationResult, ValidationCode, ValidationFinding
        pipeline_result = PipelineResult(
            overall_passed=False,
            sanitized_data=ai_data,
            results=[ValidationResult(
                validator_name="pipeline_crash",
                findings=[ValidationFinding(
                    code=ValidationCode.GENERAL_UNEXPECTED_TYPE,
                    severity=ValidationSeverity.CRITICAL,
                    message=f"Validation pipeline crashed: {type(e).__name__}: {e}",
                    field_path="<pipeline>",
                )],
                passed=False,
            )],
            blocking_findings=1,
        )

    # Step 3: Decision — save or rollback
    if pipeline_result.overall_passed:
        # PASS: Update resume with sanitized data
        try:
            resume.parsed_data = pipeline_result.sanitized_data
            resume.save(update_fields=["parsed_data", "updated_at"])

            # Audit log
            audit.log_modification(
                user=user,
                resume=resume,
                operation=operation,
                validation_result=pipeline_result,
                before_data=current_data,
                after_data=pipeline_result.sanitized_data,
                rollback_triggered=False,
                snapshot_id=snapshot.id,
                ai_provider=context.get("ai_provider", ""),
                ai_model=context.get("ai_model", ""),
                processing_time_ms=int(pipeline_result.processing_time_ms),
                ip_address=context.get("ip_address"),
                user_agent=context.get("user_agent", ""),
            )

            logger.info(f"AI output saved for resume {resume.id} (operation={operation})")
            return True, pipeline_result.sanitized_data, pipeline_result

        except Exception as e:
            logger.error(f"Database save failed: {e}, triggering rollback")
            restored = rollback_mgr.rollback(snapshot.id)
            if restored:
                # Try to restore
                try:
                    resume.parsed_data = restored
                    resume.save(update_fields=["parsed_data", "updated_at"])
                except Exception:
                    logger.critical(f"Rollback save also failed for resume {resume.id}")

            audit.log_modification(
                user=user,
                resume=resume,
                operation=operation,
                validation_result=pipeline_result,
                before_data=current_data,
                after_data=restored or current_data,
                rollback_triggered=True,
                snapshot_id=snapshot.id,
                metadata={"save_error": str(e)},
            )

            return False, restored or current_data, pipeline_result

    else:
        # FAIL: Rollback
        logger.warning(
            f"AI output BLOCKED for resume {resume.id} "
            f"(operation={operation}, findings={pipeline_result.blocking_findings})"
        )

        restored = rollback_mgr.rollback(snapshot.id)

        audit.log_modification(
            user=user,
            resume=resume,
            operation=operation,
            validation_result=pipeline_result,
            before_data=current_data,
            after_data=restored or current_data,
            rollback_triggered=True,
            snapshot_id=snapshot.id,
            ai_provider=context.get("ai_provider", ""),
            ai_model=context.get("ai_model", ""),
        )

        return False, restored or current_data, pipeline_result


# ─── Convenience Functions for Common Operations ─────────────────────────────

def validate_resume_content(ai_data: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> PipelineResult:
    """Validate AI-generated full resume content (from generate_resume_content)."""
    return validate_ai_output(ai_data, operation="generate_resume", context=context)


def validate_bullet(ai_data: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> PipelineResult:
    """Validate AI-generated bullet point (from generate_bullets)."""
    return validate_ai_output(ai_data, operation="generate_bullets", context=context)


def validate_summary(ai_data: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> PipelineResult:
    """Validate AI-generated summary (from generate_summary)."""
    return validate_ai_output(ai_data, operation="generate_summary", context=context)


def validate_cover_letter(ai_data: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> PipelineResult:
    """Validate AI-generated cover letter (from generate_cover_letter)."""
    return validate_ai_output(ai_data, operation="generate_cover_letter", context=context)


def get_validation_stats(user_id: Optional[str] = None) -> Dict[str, Any]:
    """Get audit statistics for validation events."""
    return get_audit_logger().get_stats(user_id=user_id)
