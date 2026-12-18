"""
Celery tasks for resume analysis — background processing.
"""

import logging
from celery import shared_task
from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)
User = get_user_model()


def _get_user(user_id):
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        logger.error("Task user %s not found", user_id)
        return None


@shared_task(name="analysis.analyze_resume", bind=True, max_retries=2)
def analyze_resume_task(self, user_id, resume_id, job_description=""):
    """Run AI resume analysis in background and persist the result."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.resumes.models import Resume
    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage
    from .models import ResumeAnalysis

    try:
        resume = Resume.objects.get(id=resume_id, user=user)
    except Resume.DoesNotExist:
        return {"error": "Resume not found"}

    ai_service = AIService()
    try:
        analysis_result = ai_service.analyze_resume(resume.parsed_data, job_description)
    except Exception as e:
        logger.error("AI analysis failed: %s", e)
        analysis_result = {
            "overall_score": 0,
            "section_scores": {},
            "strengths": [],
            "weaknesses": ["AI analysis temporarily unavailable"],
            "recommendations": [],
            "keyword_analysis": {},
            "ats_score": 0,
            "formatting_score": 0,
            "content_score": 0,
            "impact_score": 0,
        }

    log_ai_usage(user, "resume_analysis")

    analysis = ResumeAnalysis.objects.create(
        user=user,
        resume=resume,
        job_description=job_description,
        overall_score=analysis_result.get("overall_score", 0),
        section_scores=analysis_result.get("section_scores", {}),
        strengths=analysis_result.get("strengths", []),
        weaknesses=analysis_result.get("weaknesses", []),
        recommendations=analysis_result.get("recommendations", []),
        keyword_analysis=analysis_result.get("keyword_analysis", {}),
        ats_score=analysis_result.get("ats_score", 0),
        formatting_score=analysis_result.get("formatting_score", 0),
        content_score=analysis_result.get("content_score", 0),
        impact_score=analysis_result.get("impact_score", 0),
        processing_time_ms=analysis_result.get("processing_time_ms", 0),
    )

    return {
        "analysis_id": str(analysis.id),
        "overall_score": analysis.overall_score,
    }


@shared_task(name="analysis.generate_bullets", bind=True, max_retries=2)
def generate_bullets_task(self, user_id, resume_id, original_text, category="experience"):
    """Generate enhanced bullet points in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.resumes.models import Resume
    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage
    from .models import BulletPoint

    try:
        resume = Resume.objects.get(id=resume_id, user=user)
    except Resume.DoesNotExist:
        return {"error": "Resume not found"}

    ai_service = AIService()
    try:
        result = ai_service.generate_bullets(original_text, category)
    except Exception as e:
        logger.error("AI bullet generation failed: %s", e)
        result = {
            "enhanced_text": original_text,
            "metrics": {},
            "keywords": [],
            "rating": 5,
        }

    log_ai_usage(user, "bullet_generation")

    bullet = BulletPoint.objects.create(
        user=user,
        resume=resume,
        original_text=original_text,
        enhanced_text=result.get("enhanced_text", original_text),
        category=category,
        metrics=result.get("metrics", {}),
        keywords=result.get("keywords", []),
        rating=result.get("rating", 0),
    )

    return {
        "bullet_id": str(bullet.id),
        "enhanced_text": bullet.enhanced_text,
        "rating": bullet.rating,
    }


@shared_task(name="analysis.generate_cover_letter", bind=True, max_retries=2)
def generate_cover_letter_task(
    self, user_id, resume_id, job_title, company_name,
    job_description="", tone="professional"
):
    """Generate cover letter in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.resumes.models import Resume
    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage
    from .models import CoverLetter

    try:
        resume = Resume.objects.get(id=resume_id, user=user)
    except Resume.DoesNotExist:
        return {"error": "Resume not found"}

    ai_service = AIService()
    try:
        result = ai_service.generate_cover_letter(
            resume.parsed_data, job_title, company_name,
            job_description, tone,
        )
    except Exception as e:
        logger.error("AI cover letter generation failed: %s", e)
        result = {"content": "Cover letter generation temporarily unavailable."}

    log_ai_usage(user, "cover_letter")

    content = result.get("content") or result.get("cover_letter", "")

    cover_letter = CoverLetter.objects.create(
        user=user,
        resume=resume,
        job_title=job_title,
        company_name=company_name,
        job_description=job_description,
        content=content,
        tone=tone,
    )

    return {
        "cover_letter_id": str(cover_letter.id),
        "content": cover_letter.content,
    }
