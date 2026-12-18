"""
Celery tasks for skill gap analysis — background processing.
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


@shared_task(name="skill_gap.extract_skills", bind=True, max_retries=2)
def extract_skills_task(self, user_id, content, source_type, target_role=""):
    """Extract skills from content in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage

    ai = AIService()
    try:
        result = ai.extract_skills(content, source_type, target_role)
    except Exception as e:
        logger.error("AI skill extraction failed: %s", e)
        return {"error": "Skill extraction temporarily unavailable"}

    # Normalize extracted skills
    try:
        from apps.skill_gap.skill_matcher import get_matcher
        matcher = get_matcher()
        if "skills" in result:
            normalized = []
            for skill in result["skills"]:
                ns = matcher.normalize_skill(
                    skill.get("name", ""),
                    skill.get("proficiency", "intermediate"),
                    source=source_type,
                )
                skill["name"] = ns.canonical_name.title()
                skill["category"] = ns.category
                skill["confidence"] = ns.confidence
                normalized.append(skill)
            result["skills"] = normalized
    except Exception as e:
        logger.warning("Skill normalization failed: %s", e)

    log_ai_usage(user, "skill_extraction")
    return result


@shared_task(name="skill_gap.analyze_gap", bind=True, max_retries=2)
def analyze_gap_task(
    self, user_id, target_role, job_description="",
    current_skills=None, resume_data=None
):
    """Run full skill gap analysis in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage
    from .models import SkillGapAnalysis
    from .serializers import SkillGapAnalysisSerializer

    ai = AIService()
    try:
        result = ai.analyze_skill_gap(
            target_role=target_role,
            job_description=job_description,
            current_skills=current_skills or [],
            resume_data=resume_data or {},
        )
    except Exception as e:
        logger.error("AI skill gap analysis failed: %s", e)
        return {"error": "Analysis temporarily unavailable"}

    if "error" in result:
        return result

    analysis = SkillGapAnalysis.objects.create(
        user=user,
        target_role=target_role,
        job_description=job_description,
        resume_snapshot=resume_data or {},
        current_skills=current_skills or [],
        required_skills=result.get("required_skills", []),
        matched_skills=result.get("matched_skills", []),
        missing_skills=result.get("missing_skills", []),
        nice_to_have_skills=result.get("nice_to_have", []),
        radar_scores=result.get("radar_scores", {}),
        priority_matrix=result.get("priority_matrix", {}),
        career_trajectory=result.get("career_trajectory", {}),
        market_intelligence=result.get("market_intelligence", {}),
        executive_summary=result.get("executive_summary", ""),
        overall_match=result.get("overall_match", 0),
        ai_raw_response=result,
        processing_time_ms=result.get("processing_time_ms", 0),
    )

    log_ai_usage(user, "skill_gap_analysis")

    response_data = SkillGapAnalysisSerializer(analysis).data
    response_data["parsed_jd"] = result.get("parsed_jd", None)
    response_data["confidence_score"] = result.get("confidence_score", 0.5)

    return response_data
