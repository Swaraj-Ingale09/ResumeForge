"""
Celery tasks for AI services — background processing for all AI operations.
"""

import asyncio
import logging
from celery import shared_task
from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)
User = get_user_model()


# ─── Helper ────────────────────────────────────────────────────────────────

def _get_user(user_id):
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        logger.error("Task user %s not found", user_id)
        return None


def _run_coro(coro_factory):
    """
    Run a coroutine factory to completion from synchronous Celery task code.

    Uses a fresh event loop; falls back to a worker thread if a loop is
    somehow already running in this context (defensive, mirrors AIService).
    """
    try:
        return asyncio.run(coro_factory())
    except RuntimeError:
        import concurrent.futures
        with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
            return pool.submit(asyncio.run, coro_factory()).result()


# ─── Resume Generation Tasks ──────────────────────────────────────────────

@shared_task(name="ai_services.generate_summary", bind=True, max_retries=2)
def generate_summary_task(self, user_id, personal_info, experience, skills, hints=""):
    """Generate AI resume summary in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage

    ai = AIService()
    try:
        result = ai.generate_summary(
            personal_info=personal_info,
            experience=experience,
            skills=skills,
            hints=hints,
        )
        log_ai_usage(user, "summary_generation")
        return result
    except Exception as exc:
        logger.exception("generate_summary_task failed for user %s", user_id)
        raise self.retry(exc=exc, countdown=30)


@shared_task(name="ai_services.generate_resume_content", bind=True, max_retries=2)
def generate_resume_content_task(
    self, user_id, name, target_role, industry="",
    years_experience="", skills=None, experience_text="",
    education_text="", about_me=""
):
    """Generate full resume content in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage

    ai = AIService()
    try:
        result = ai.generate_resume_content(
            name=name, target_role=target_role, industry=industry,
            years_experience=years_experience, skills=skills or [],
            experience_text=experience_text, education_text=education_text,
            about_me=about_me,
        )
        log_ai_usage(user, "resume_content_generation")
        return result
    except Exception as exc:
        logger.exception("generate_resume_content_task failed for user %s", user_id)
        raise self.retry(exc=exc, countdown=30)


# ─── Resume Analysis Tasks ────────────────────────────────────────────────

@shared_task(name="ai_services.roast_resume", bind=True, max_retries=2)
def roast_resume_task(self, user_id, resume_text, tone="brutal"):
    """Roast a resume in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage

    ai = AIService()
    prompt = f"""You are a brutally honest resume reviewer. Roast this resume with {tone} humor.
Be specific about what's wrong and provide actionable fixes.

Resume:
{resume_text}

Return JSON with this structure:
{{
  "roasts": [
    {{
      "category": "Summary|Experience|Skills|Education|Projects|Formatting",
      "severity": "brutal|savage|mild",
      "text": "The roast text",
      "suggestion": "How to fix it"
    }}
  ],
  "overall_score": 0-100,
  "summary": "One line overall verdict"
}}"""

    try:
        result = _run_coro(lambda: ai._generate_json_safe(prompt))
        log_ai_usage(user, "resume_roast")
        return result
    except Exception as exc:
        logger.exception("roast_resume_task failed for user %s", user_id)
        raise self.retry(exc=exc, countdown=30)


@shared_task(name="ai_services.battle_resumes", bind=True, max_retries=2)
def battle_resumes_task(self, user_id, resume_a_text, resume_b_text):
    """Compare two resumes in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage

    ai = AIService()
    prompt = f"""Compare these two resumes and determine which is stronger.

Resume A:
{resume_a_text}

Resume B:
{resume_b_text}

Return JSON with this structure:
{{
  "winner": "A"|"B"|"tie",
  "resumeA": {{
    "score": 0-100,
    "strengths": ["strength1", "strength2", "strength3"],
    "weaknesses": ["weakness1", "weakness2"]
  }},
  "resumeB": {{
    "score": 0-100,
    "strengths": ["strength1", "strength2", "strength3"],
    "weaknesses": ["weakness1", "weakness2"]
  }},
  "categoryResults": [
    {{
      "category": "Content Quality|ATS Compatibility|Keyword Optimization|Formatting|Impact & Metrics|Overall Design",
      "winner": "A"|"B"|"tie",
      "scoreA": 0-100,
      "scoreB": 0-100
    }}
  ],
  "explanation": "Detailed explanation of why the winner won"
}}"""

    try:
        result = _run_coro(lambda: ai._generate_json_safe(prompt))
        log_ai_usage(user, "resume_battle")
        return result
    except Exception as exc:
        logger.exception("battle_resumes_task failed for user %s", user_id)
        raise self.retry(exc=exc, countdown=30)


@shared_task(name="ai_services.generate_roadmap", bind=True, max_retries=2)
def generate_roadmap_task(self, user_id, current_role, target_role, timeline_months=12):
    """Generate career roadmap in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage

    ai = AIService()
    prompt = f"""Create a detailed career roadmap from "{current_role}" to "{target_role}" over {timeline_months} months.

Return JSON with this structure:
{{
  "currentRole": "{current_role}",
  "targetRole": "{target_role}",
  "timeline": {timeline_months},
  "milestones": [
    {{
      "month": 1,
      "title": "Milestone title",
      "skills": ["skill1", "skill2"],
      "resources": [
        {{"type": "course|video|project|book", "title": "Resource title", "url": "optional url"}}
      ],
      "completed": false
    }}
  ]
}}

Create 4-6 milestones evenly spaced across the timeline. Each milestone should have 2-4 skills and 2-3 resources."""

    try:
        result = _run_coro(lambda: ai._generate_json_safe(prompt))
        log_ai_usage(user, "career_roadmap")
        return result
    except Exception as exc:
        logger.exception("generate_roadmap_task failed for user %s", user_id)
        raise self.retry(exc=exc, countdown=30)


@shared_task(name="ai_services.generate_achievement", bind=True, max_retries=2)
def generate_achievement_task(self, user_id, description, technologies=None, impact="", project_url=""):
    """Generate achievement bullet points in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage

    ai = AIService()
    tech_str = ", ".join(technologies) if technologies else "not specified"
    prompt = f"""Generate 4 professional resume bullet points from this achievement description.
Technologies used: {tech_str}
Impact: {impact or "not specified"}
Project URL: {project_url or "not provided"}

Description:
{description}

Return JSON with this structure:
{{
  "bullets": [
    {{
      "text": "Bullet point text using STAR method with quantified results",
      "rating": 1-5,
      "starCompliant": true/false
    }}
  ]
}}

Each bullet should start with a strong action verb, include specific metrics where possible, and follow the STAR format."""

    try:
        result = _run_coro(lambda: ai._generate_json_safe(prompt))
        log_ai_usage(user, "achievement_generation")
        return result
    except Exception as exc:
        logger.exception("generate_achievement_task failed for user %s", user_id)
        raise self.retry(exc=exc, countdown=30)


@shared_task(name="ai_services.generate_github_bullets", bind=True, max_retries=2)
def generate_github_bullets_task(self, user_id, repo_name, repo_description="", language="", custom_prompt=""):
    """Generate GitHub bullet points in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage

    ai = AIService()
    prompt = f"""Generate 3-4 professional resume bullet points for a GitHub repository.

Repository: {repo_name}
Description: {repo_description}
Language: {language}
{f"Additional context: {custom_prompt}" if custom_prompt else ""}

Return JSON with this structure:
{{
  "bullets": [
    {{
      "text": "Professional bullet point describing the project contribution"
    }}
  ]
}}

Each bullet should quantify achievements, use strong action verbs, and highlight technical skills."""

    try:
        result = _run_coro(lambda: ai._generate_json_safe(prompt))
        log_ai_usage(user, "github_bullets")
        return result
    except Exception as exc:
        logger.exception("generate_github_bullets_task failed for user %s", user_id)
        raise self.retry(exc=exc, countdown=30)


# ─── Resume Tailoring Task ────────────────────────────────────────────────

@shared_task(name="ai_services.tailor_resume", bind=True, max_retries=2)
def tailor_resume_task(self, user_id, resume_data, job_description, target_role="", target_company=""):
    """Tailor resume for a specific job in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.resume_tailoring_service import get_tailoring_service
    from apps.ai_services.usage_limit import log_ai_usage

    service = get_tailoring_service()
    try:
        result = service.tailor_resume(
            resume_data=resume_data,
            job_description=job_description,
            target_role=target_role,
            target_company=target_company,
        )
        log_ai_usage(
            user, "resume_tailoring",
            tokens_used=0, provider="hybrid", model="tailoring-v1",
            task_type="resume_optimization",
            status="success" if result.get("validation_status") != "failed" else "error",
            latency_ms=result.get("processing_time_ms", 0),
        )
        return result
    except Exception as exc:
        logger.exception("tailor_resume_task failed for user %s", user_id)
        raise self.retry(exc=exc, countdown=30)
