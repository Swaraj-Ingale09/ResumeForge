"""
AI-powered resume tailoring module for ResumeForge.

Analyzes a job description and suggests resume modifications to improve
keyword coverage and ATS compatibility.
"""

import json
import logging
from typing import Any, Dict, Optional

logger = logging.getLogger(__name__)


def analyze_job_description(job_description: str) -> Dict[str, Any]:
    """
    Extract key skills, requirements, and keywords from a job description.

    Args:
        job_description: Raw JD text.

    Returns:
        Dict with extracted keywords, required skills, and preferred skills.
    """
    from apps.ai_services.resume_tailoring_service import (
        _extract_keywords_deterministic,
    )

    keywords = _extract_keywords_deterministic(job_description)

    lines = job_description.split("\n")
    requirements = []
    preferred = []

    in_requirements = False
    in_preferred = False

    for line in lines:
        stripped = line.strip()
        lower = stripped.lower()

        if "require" in lower and ("skill" in lower or "qualif" in lower or ":"):
            in_requirements = True
            in_preferred = False
            continue
        if "prefer" in lower or "nice to have" in lower or "bonus" in lower:
            in_requirements = False
            in_preferred = True
            continue
        if not stripped:
            in_requirements = False
            in_preferred = False
            continue

        if stripped.startswith(("-", "•", "*", "\u2022")):
            item = stripped.lstrip("-•* ").strip()
            if in_requirements:
                requirements.append(item)
            elif in_preferred:
                preferred.append(item)

    return {
        "keywords": keywords,
        "requirements": requirements,
        "preferred": preferred,
        "total_keywords": len(keywords),
    }


def tailor_resume(
    resume_data: Dict[str, Any],
    job_description: str,
    target_role: str = "",
    target_company: str = "",
) -> Dict[str, Any]:
    """
    Generate tailored resume suggestions for a specific job description.

    Args:
        resume_data: Full resume JSON.
        job_description: Raw JD text.
        target_role: Target job title.
        target_company: Target company name.

    Returns:
        Dict with tailored_resume, match_score, suggestions, and keyword analysis.
    """
    from apps.ai_services.resume_tailoring_service import (
        ResumeTailoringService,
        _extract_keywords_deterministic,
        _compute_keyword_coverage,
        _compute_ats_score,
    )

    service = ResumeTailoringService()

    result = service.tailor_resume(
        resume_data=resume_data,
        job_description=job_description,
        target_role=target_role or resume_data.get("personal_info", {}).get("professional_title", ""),
        target_company=target_company,
    )

    jd_keywords = _extract_keywords_deterministic(job_description)
    resume_text = json.dumps(resume_data).lower()
    resume_keywords = _extract_keywords_deterministic(resume_text)

    match_score = _compute_keyword_coverage(resume_keywords, jd_keywords)

    suggestions = []
    for t in result.get("transformations", []):
        suggestions.append({
            "section": t.get("section", ""),
            "field": t.get("field", ""),
            "original": t.get("original", ""),
            "optimized": t.get("optimized", ""),
            "reason": t.get("reason", ""),
            "confidence": t.get("confidence", 0),
        })

    return {
        "tailored_resume": result.get("optimized_resume", resume_data),
        "match_score": match_score,
        "ats_score_before": result.get("ats_score_before", 0),
        "ats_score_after": result.get("ats_score_after", 0),
        "keyword_coverage_before": result.get("keyword_coverage_before", 0),
        "keyword_coverage_after": result.get("keyword_coverage_after", 0),
        "suggestions": suggestions,
        "keyword_analysis": result.get("keyword_analysis", {}),
        "confidence_score": result.get("confidence_score", 0),
        "processing_time_ms": result.get("processing_time_ms", 0),
    }


def apply_tailoring(
    resume_data: Dict[str, Any],
    tailored_data: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Apply tailored modifications to a resume.

    Args:
        resume_data: Original resume JSON.
        tailored_data: Tailored resume data from tailor_resume().

    Returns:
        Updated resume JSON with tailoring applied.
    """
    if not tailored_data:
        return resume_data

    merged = dict(resume_data)

    for key in ("summary",):
        if key in tailored_data and tailored_data[key]:
            merged[key] = tailored_data[key]

    for section_key in ("experience", "education", "skills", "projects", "certifications"):
        if section_key in tailored_data and isinstance(tailored_data[section_key], list):
            merged[section_key] = tailored_data[section_key]

    return merged
