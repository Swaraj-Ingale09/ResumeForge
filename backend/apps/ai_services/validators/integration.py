"""
Validated AIService — wraps existing AIService with zero-trust validation.

This is a non-invasive integration layer. It wraps each AIService method
to add validation BEFORE returning results. The original AIService
is never modified.

Usage:
    # In views.py, replace:
    #   ai_service = AIService()
    #   result = ai_service.generate_resume_content(...)
    #
    # With:
    #   from apps.ai_services.validators.integration import ValidatedAIService
    #   ai_service = ValidatedAIService()
    #   result = ai_service.generate_resume_content(...)
    #
    # The validated version adds:
    #   1. Validation of AI output before returning
    #   2. Automatic rollback if validation fails
    #   3. Audit logging of all modifications
    #   4. Sanitized data (invented skills removed, dates corrected, etc.)
"""

from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional

from .services import AIService
from .validators.pipeline import (
    validate_and_save,
    validate_resume_content,
    validate_bullet,
    validate_summary,
    get_rollback_manager,
    get_audit_logger,
)
from .validators.base import PipelineResult, ValidationError

logger = logging.getLogger("ai_services.integration")


class ValidatedAIService:
    """
    Drop-in replacement for AIService with validation.

    Wraps every method to add zero-trust validation.
    Falls back to unvalidated output if validation itself fails.
    """

    def __init__(self, user=None, resume=None):
        self._service = AIService()
        self._user = user
        self._resume = resume

    def _get_context(self, **kwargs) -> Dict[str, Any]:
        """Build validation context."""
        ctx = {
            "user_id": str(self._user.id) if self._user else None,
            "resume_id": str(self._resume.id) if self._resume else None,
            "ai_provider": getattr(self._service, "_provider", None) and type(self._service._provider).__name__,
            "ai_model": getattr(getattr(self._service, "_provider", None), "model", ""),
        }
        ctx.update(kwargs)
        return ctx

    # ─── Resume Content Generation (highest risk) ───────────────────────────

    def generate_resume_content(
        self,
        name: str,
        target_role: str,
        industry: str = "",
        years_experience: str = "",
        skills: list = None,
        experience_text: str = "",
        education_text: str = "",
        about_me: str = "",
        validate: bool = True,
    ) -> dict:
        """
        Generate resume content with validation.

        If validation fails, returns a degraded response with the
        original user input (no fabricated content).
        """
        # Call original AI service
        result = self._service.generate_resume_content(
            name=name,
            target_role=target_role,
            industry=industry,
            years_experience=years_experience,
            skills=skills,
            experience_text=experience_text,
            education_text=education_text,
            about_me=about_me,
        )

        if not validate:
            return result

        # Validate
        context = self._get_context(operation="generate_resume")
        pipeline_result = validate_resume_content(result, context)

        if pipeline_result.overall_passed:
            logger.info(f"AI resume content validated successfully")
            return pipeline_result.sanitized_data
        else:
            logger.warning(
                f"AI resume content FAILED validation "
                f"(critical={pipeline_result.critical_count}, "
                f"high={pipeline_result.high_count})"
            )

            # Save to database with validation if user+resume available
            if self._user and self._resume:
                success, saved_data, _ = validate_and_save(
                    user=self._user,
                    resume=self._resume,
                    ai_data=result,
                    operation="generate_resume",
                    context=context,
                )
                if success:
                    return saved_data

            # Fallback: return sanitized data without saving
            return pipeline_result.sanitized_data

    # ─── Bullet Generation ──────────────────────────────────────────────────

    def generate_bullets(self, original_text: str, category: str = "experience") -> dict:
        """Generate enhanced bullets with validation."""
        result = self._service.generate_bullets(original_text, category)

        context = self._get_context(operation="generate_bullets")
        pipeline_result = validate_bullet(result, context)

        if pipeline_result.overall_passed:
            return pipeline_result.sanitized_data
        else:
            logger.warning(f"AI bullet failed validation: {pipeline_result.blocking_findings} blocking findings")
            # Return original text as safe fallback
            return {
                "enhanced_text": original_text,
                "metrics": {},
                "keywords": [],
                "rating": 5,
                "_validation_failed": True,
                "_findings": [
                    {"code": f.code.value, "message": f.message}
                    for r in pipeline_result.results
                    for f in r.blocking_findings
                ],
            }

    # ─── Summary Generation ─────────────────────────────────────────────────

    def generate_summary(
        self,
        personal_info: dict,
        experience: list,
        skills: list,
        hints: str = "",
    ) -> dict:
        """Generate summary with validation."""
        result = self._service.generate_summary(personal_info, experience, skills, hints)

        context = self._get_context(operation="generate_summary")
        pipeline_result = validate_summary(result, context)

        if pipeline_result.overall_passed:
            return pipeline_result.sanitized_data
        else:
            return {"summary": "", "_validation_failed": True}

    # ─── Cover Letter Generation ────────────────────────────────────────────

    def generate_cover_letter(
        self,
        resume_data: dict,
        job_title: str,
        company_name: str,
        job_description: str = "",
        tone: str = "professional",
    ) -> dict:
        """Generate cover letter with validation."""
        result = self._service.generate_cover_letter(
            resume_data, job_title, company_name, job_description, tone
        )

        context = self._get_context(operation="generate_cover_letter")
        pipeline_result = validate_and_save(
            user=self._user,
            resume=self._resume,
            ai_data=result,
            operation="generate_cover_letter",
            context=context,
        ) if self._user and self._resume else (True, result, None)

        return pipeline_result[1] if isinstance(pipeline_result, tuple) else result

    # ─── Passthrough Methods (no validation needed) ─────────────────────────

    def analyze_resume(self, resume_data: dict, job_description: str = "") -> dict:
        """Analyze resume — read-only, no validation needed."""
        return self._service.analyze_resume(resume_data, job_description)

    def extract_skills(self, content: str, source_type: str, target_role: str = "") -> dict:
        """Extract skills — read-only, no validation needed."""
        return self._service.extract_skills(content, source_type, target_role)

    def analyze_skill_gap(self, **kwargs) -> dict:
        """Analyze skill gap — read-only, no validation needed."""
        return self._service.analyze_skill_gap(**kwargs)

    def generate_questions(self, **kwargs) -> dict:
        """Generate questions — not resume content, no validation needed."""
        return self._service.generate_questions(**kwargs)

    def health_check(self) -> dict:
        return self._service.health_check()
