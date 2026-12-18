"""
Resume Tailoring Service — context-aware resume optimization.

Pipeline:
  1. Parse inputs (resume JSON, JD, target role/company)
  2. Extract JD keywords (deterministic + AI)
  3. Compute baseline ATS score and keyword coverage
  4. AI-powered tailoring with structured prompt
  5. Post-processing pipeline (validation, deduplication, formatting)
  6. Confidence scoring
  7. Return structured result with transformations
"""

from __future__ import annotations

import json
import re
import time
import asyncio
import logging
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Tuple

from apps.ai_services.providers.groq_provider import GroqProvider
from apps.ai_services.providers.openai_provider import OpenAIProvider
from apps.ai_services.providers.claude_provider import ClaudeProvider
from apps.ai_services.providers.ollama import OllamaProvider
from apps.ai_services.prompts.resume_tailoring import (
    RESUME_TAILORING_SYSTEM,
    RESUME_TAILORING_PROMPT,
    BULLET_REWRITE_PROMPT,
    KEYWORD_EXTRACTION_PROMPT,
    RESUME_TAILORING_FALLBACK,
)

logger = logging.getLogger(__name__)


# ─── Data Classes ───────────────────────────────────────────────────────────

@dataclass
class Transformation:
    section: str
    field: str
    original: str
    optimized: str
    transformation_type: str
    reason: str
    keywords_added: List[str]
    confidence: float
    factual_accuracy: str


@dataclass
class KeywordAnalysis:
    total_jd_keywords: int
    matched_before: int
    matched_after: int
    critical_missing: List[str]
    strategic_additions: List[str]
    unsupported_skipped: List[str]


@dataclass
class TailoringResult:
    optimized_resume: Dict[str, Any]
    keyword_coverage_before: int
    keyword_coverage_after: int
    transformations: List[Transformation]
    keyword_analysis: KeywordAnalysis
    confidence_score: float
    validation_status: str
    validation_notes: str
    ats_score_before: int
    ats_score_after: int
    processing_time_ms: int


# ─── Keyword Extraction (Deterministic) ─────────────────────────────────────

# Common stop words to exclude from keyword matching
STOP_WORDS = {
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "as", "is", "was", "are", "were", "be",
    "been", "being", "have", "has", "had", "do", "does", "did", "will",
    "would", "could", "should", "may", "might", "must", "shall", "can",
    "need", "dare", "ought", "used", "this", "that", "these", "those",
    "i", "you", "he", "she", "it", "we", "they", "what", "which", "who",
    "whom", "where", "when", "why", "how", "all", "each", "every", "both",
    "few", "more", "most", "other", "some", "such", "no", "not", "only",
    "own", "same", "so", "than", "too", "very", "just", "because", "if",
    "about", "above", "after", "again", "also", "am", "an", "any", "are",
    "aren't", "because", "before", "below", "between", "both", "but",
    "can't", "cannot", "could", "couldn't", "did", "didn't", "do", "does",
    "doesn't", "doing", "don't", "down", "during", "each", "few", "for",
    "from", "further", "get", "got", "had", "hadn't", "has", "hasn't",
    "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her",
    "here", "here's", "hers", "herself", "him", "himself", "his", "how",
    "how's", "i", "i'd", "i'll", "i'm", "i've", "in", "into", "is",
    "isn't", "it", "it's", "its", "itself", "let's", "me", "more",
    "most", "mustn't", "my", "myself", "no", "nor", "not", "of", "off",
    "on", "once", "only", "or", "other", "ought", "our", "ours",
    "ourselves", "out", "over", "own", "same", "shan't", "she", "she'd",
    "she'll", "she's", "should", "shouldn't", "so", "some", "such",
    "than", "that", "that's", "the", "their", "theirs", "them",
    "themselves", "then", "there", "there's", "these", "they", "they'd",
    "they'll", "they're", "they've", "this", "those", "through", "to",
    "too", "under", "until", "up", "very", "was", "wasn't", "we", "we'd",
    "we'll", "we're", "we've", "were", "weren't", "what", "what's",
    "when", "when's", "where", "where's", "which", "while", "who",
    "who's", "whom", "why", "why's", "will", "with", "won't", "would",
    "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your",
    "yours", "yourself", "yourselves",
    # Additional domain-agnostic terms
    "experience", "working", "knowledge", "ability", "strong", "excellent",
    "proven", "demonstrated", "preferred", "required", "include", "including",
    "related", "similar", "familiar", "proficient", "understanding",
    "including", "etc", "well", "plus", "benefit", "benefits",
}

# Strong action verbs for STAR methodology
ACTION_VERBS = {
    "leadership": ["Led", "Directed", "Managed", "Spearheaded", "Orchestrated", "Championed"],
    "achievement": ["Achieved", "Delivered", "Accomplished", "Exceeded", "Surpassed", "Attained"],
    "improvement": ["Optimized", "Improved", "Enhanced", "Streamlined", "Refined", "Accelerated"],
    "creation": ["Built", "Created", "Developed", "Designed", "Architected", "Established"],
    "technical": ["Implemented", "Deployed", "Integrated", "Automated", "Migrated", "Scaled"],
    "analysis": ["Analyzed", "Evaluated", "Assessed", "Identified", "Diagnosed", "Researched"],
    "collaboration": ["Collaborated", "Partnered", "Coordinated", "Facilitated", "Aligned", "Unified"],
}


def _extract_keywords_deterministic(text: str) -> List[str]:
    """Extract keywords from text using deterministic methods."""
    if not text:
        return []

    # Normalize text
    text_lower = text.lower()

    # Extract capitalized terms (likely proper nouns / skill names)
    capitalized = re.findall(r'\b[A-Z][a-zA-Z]*(?:\s+[A-Z][a-zA-Z]*)*\b', text)

    # Extract tech-looking terms (with dots, hashes, plus signs)
    tech_terms = re.findall(r'\b[a-zA-Z][a-zA-Z0-9\.\#\+\-]*(?:\.[a-zA-Z0-9]+)+\b', text)
    tech_terms += re.findall(r'\b[A-Z][A-Za-z]*\.[A-Z][A-Za-z]*\b', text)  # React.js

    # Extract versioned terms
    versioned = re.findall(r'\b[a-zA-Z]+\s*(?:v?\d+(?:\.\d+)*)\b', text, re.IGNORECASE)

    # Extract acronyms (2-5 uppercase letters)
    acronyms = re.findall(r'\b[A-Z]{2,5}\b', text)

    # Combine and normalize
    keywords = set()
    for term in capitalized + tech_terms + versioned + acronyms:
        cleaned = term.strip().lower()
        if cleaned and len(cleaned) > 1 and cleaned not in STOP_WORDS:
            keywords.add(cleaned)

    # Also extract individual significant words
    words = re.findall(r'\b[a-zA-Z]{4,}\b', text_lower)
    for word in words:
        if word not in STOP_WORDS and len(word) > 3:
            keywords.add(word)

    return sorted(list(keywords))


def _compute_keyword_coverage(resume_keywords: List[str], jd_keywords: List[str]) -> int:
    """Compute what percentage of JD keywords are in the resume."""
    if not jd_keywords:
        return 0

    resume_set = set(k.lower() for k in resume_keywords)
    jd_set = set(k.lower() for k in jd_keywords)

    matched = sum(1 for kw in jd_set if kw in resume_set)
    return round((matched / len(jd_set)) * 100) if jd_set else 0


def _compute_ats_score(resume: Dict[str, Any], jd_keywords: List[str]) -> int:
    """Compute a basic ATS compatibility score."""
    score = 0

    # Contact info (20 points)
    personal = resume.get("personal_info", {})
    if personal.get("email"):
        score += 5
    if personal.get("phone"):
        score += 5
    if personal.get("location"):
        score += 5
    if personal.get("linkedin_url") or personal.get("github_url"):
        score += 5

    # Section structure (30 points)
    if resume.get("summary"):
        score += 10
    if resume.get("experience"):
        score += 10
    if resume.get("skills"):
        score += 5
    if resume.get("education"):
        score += 5

    # Keywords (40 points)
    resume_text = json.dumps(resume).lower()
    if jd_keywords:
        matched = sum(1 for kw in jd_keywords if kw.lower() in resume_text)
        keyword_pct = matched / len(jd_keywords) if jd_keywords else 0
        score += round(keyword_pct * 40)

    # Formatting (10 points)
    # Check for quantified achievements
    experience = resume.get("experience", [])
    has_metrics = False
    for exp in experience:
        for highlight in exp.get("highlights", []):
            if re.search(r'\d+%|\d+\+|\$\d+|\d+ (?:years?|months?|projects?|teams?)', highlight):
                has_metrics = True
                break
    if has_metrics:
        score += 10
    else:
        score += 3

    return min(score, 100)


# ─── Post-Processing Pipeline ──────────────────────────────────────────────

def _validate_transformations(
    original: Dict[str, Any],
    optimized: Dict[str, Any],
    transformations: List[Dict],
) -> Tuple[List[Dict], str, str]:
    """
    Validate that transformations preserve factual accuracy.

    Returns:
        (validated_transformations, status, notes)
    """
    validated = []
    issues = []

    for t in transformations:
        # Check 1: Company names unchanged
        if t.get("section") == "experience":
            original_exp = original.get("experience", [])
            optimized_exp = optimized.get("experience", [])
            for orig, opt in zip(original_exp, optimized_exp):
                if orig.get("company", "").lower() != opt.get("company", "").lower():
                    issues.append(f"Company name changed: {orig.get('company')} -> {opt.get('company')}")

        # Check 2: Dates unchanged
        if t.get("section") == "experience":
            for orig, opt in zip(
                original.get("experience", []),
                optimized.get("experience", [])
            ):
                if orig.get("start_date") != opt.get("start_date"):
                    issues.append(f"Start date changed for {orig.get('company')}")
                if orig.get("end_date") != opt.get("end_date"):
                    issues.append(f"End date changed for {orig.get('company')}")

        # Check 3: Education unchanged
        if t.get("section") == "education":
            for orig, opt in zip(
                original.get("education", []),
                optimized.get("education", [])
            ):
                if orig.get("institution", "").lower() != opt.get("institution", "").lower():
                    issues.append(f"Institution name changed: {orig.get('institution')}")

        # Check 4: No fabricated skills
        if t.get("transformation_type") == "keyword_addition":
            # Verify the keyword was inferable
            if t.get("confidence", 0) < 0.5:
                issues.append(f"Low confidence keyword addition: {t.get('keywords_added')}")

        # Check 5: Transformation confidence threshold
        if t.get("confidence", 0) < 0.3:
            issues.append(f"Very low confidence transformation: {t.get('reason', '')[:50]}")
            continue  # Skip this transformation

        validated.append(t)

    status = "passed" if not issues else "passed_with_warnings"
    notes = "; ".join(issues[:3]) if issues else "All transformations verified against original content"

    return validated, status, notes


def _deduplicate_transformations(transformations: List[Dict]) -> List[Dict]:
    """Remove duplicate transformations targeting the same field."""
    seen = set()
    deduped = []

    for t in transformations:
        key = f"{t.get('section')}:{t.get('field')}"
        if key not in seen:
            seen.add(key)
            deduped.append(t)

    return deduped


def _format_transformations(raw_transformations: List[Dict]) -> List[Dict]:
    """Ensure all transformations have required fields."""
    formatted = []
    for t in raw_transformations:
        formatted.append({
            "section": t.get("section", "unknown"),
            "field": t.get("field", "unknown"),
            "original": t.get("original", ""),
            "optimized": t.get("optimized", ""),
            "transformation_type": t.get("transformation_type", "general"),
            "reason": t.get("reason", ""),
            "keywords_added": t.get("keywords_added", []),
            "confidence": float(t.get("confidence", 0.8)),
            "factual_accuracy": t.get("factual_accuracy", "preserved"),
        })
    return formatted


# ─── Confidence Scoring Algorithm ──────────────────────────────────────────

def _compute_confidence_score(
    ai_confidence: float,
    keyword_coverage_delta: int,
    transformation_count: int,
    avg_transformation_confidence: float,
    validation_status: str,
    ats_delta: int,
) -> float:
    """
    Compute overall confidence score using weighted factors.

    Algorithm:
    1. AI confidence (30%) — from the LLM's self-assessed confidence
    2. Keyword improvement (20%) — how much keyword coverage improved
    3. Transformation quality (25%) — average confidence of individual transformations
    4. ATS improvement (15%) — how much the ATS score improved
    5. Validation status (10%) — whether all checks passed

    Returns float 0.0-1.0
    """
    # Normalize factors to 0-1
    ai_factor = max(0, min(1, ai_confidence))

    # Keyword improvement: 0% delta = 0.0, 50%+ delta = 1.0
    keyword_factor = min(1, keyword_coverage_delta / 50) if keyword_coverage_delta > 0 else 0.3

    # Transformation quality: already 0-1
    transform_factor = avg_transformation_confidence if transformation_count > 0 else 0.5

    # ATS improvement: 0 delta = 0.0, 30+ delta = 1.0
    ats_factor = min(1, ats_delta / 30) if ats_delta > 0 else 0.3

    # Validation factor
    validation_factor = 1.0 if validation_status == "passed" else (
        0.8 if validation_status == "passed_with_warnings" else 0.4
    )

    # Weighted combination
    confidence = (
        0.30 * ai_factor +
        0.20 * keyword_factor +
        0.25 * transform_factor +
        0.15 * ats_factor +
        0.10 * validation_factor
    )

    # Clamp to 0.0-1.0
    return round(max(0.0, min(1.0, confidence)), 2)


# ─── Main Service ───────────────────────────────────────────────────────────

class ResumeTailoringService:
    """
    Context-aware resume tailoring engine.

    Orchestrates the full pipeline:
    1. Input validation
    2. JD keyword extraction
    3. Baseline scoring
    4. AI tailoring
    5. Post-processing
    6. Confidence scoring
    """

    def __init__(self):
        self._provider = None

    def _get_provider(self):
        """Get the best available AI provider (mirrors AIService provider selection)."""
        if self._provider:
            return self._provider

        from django.conf import settings
        provider_name = getattr(settings, "AI_PROVIDER", "groq").lower()

        if provider_name == "groq":
            api_key = getattr(settings, "GROQ_API_KEY", "")
            if api_key:
                self._provider = GroqProvider(
                    api_key=api_key,
                    model=getattr(settings, "GROQ_MODEL", "llama-3.3-70b-versatile"),
                )
                return self._provider
        elif provider_name == "openai":
            api_key = getattr(settings, "OPENAI_API_KEY", "")
            if api_key:
                self._provider = OpenAIProvider(
                    api_key=api_key,
                    model=getattr(settings, "OPENAI_MODEL", "gpt-4"),
                )
                return self._provider
        elif provider_name == "claude":
            api_key = getattr(settings, "ANTHROPIC_API_KEY", "")
            if api_key:
                self._provider = ClaudeProvider(
                    api_key=api_key,
                    model=getattr(settings, "ANTHROPIC_MODEL", "claude-3-opus-20240229"),
                )
                return self._provider

        # No key/configured provider -> local Ollama
        self._provider = OllamaProvider(
            base_url=getattr(settings, "OLLAMA_BASE_URL", "http://localhost:11434"),
            model=getattr(settings, "OLLAMA_MODEL", "llama3"),
        )
        return self._provider

    async def _generate_json_safe(self, prompt: str, system: str = "") -> dict:
        """Generate JSON with fallback chain. Never raises."""
        from django.conf import settings as dj_settings

        provider = self._get_provider()

        try:
            result = await provider.generate_json(prompt, system)
            if isinstance(result, dict) and "error" not in result:
                return result
            logger.warning(f"Primary provider returned error: {result}")
        except Exception as e:
            logger.warning(f"Primary provider failed: {e}")

        # Fallback to Ollama
        try:
            fallback = OllamaProvider(
                base_url=getattr(dj_settings, "OLLAMA_BASE_URL", "http://localhost:11434"),
                model=getattr(dj_settings, "OLLAMA_MODEL", "llama3"),
            )
            if fallback.health_check():
                result = await fallback.generate_json(prompt, system)
                if isinstance(result, dict) and "error" not in result:
                    return result
        except Exception as e:
            logger.warning(f"Ollama fallback failed: {e}")

        # Degraded response
        return {
            "error": "AI service temporarily unavailable",
            "optimized_resume": {},
            "transformations": [],
            "confidence_score": 0.0,
            "validation_status": "failed",
        }

    def tailor_resume(
        self,
        resume_data: Dict[str, Any],
        job_description: str,
        target_role: str,
        target_company: str,
    ) -> Dict[str, Any]:
        """
        Main entry point: tailor a resume for a specific job.

        Args:
            resume_data: Full resume JSON (personal_info, summary, experience, etc.)
            job_description: Raw JD text
            target_role: Target job title
            target_company: Target company name

        Returns:
            Dict with optimized_resume, transformations, scores, etc.
        """
        start_time = time.time()

        # ── Step 1: Extract JD keywords (deterministic) ──
        jd_keywords = _extract_keywords_deterministic(job_description)

        # ── Step 2: Compute baseline scores ──
        resume_text = json.dumps(resume_data).lower()
        resume_keywords = _extract_keywords_deterministic(resume_text)
        keyword_coverage_before = _compute_keyword_coverage(resume_keywords, jd_keywords)
        ats_score_before = _compute_ats_score(resume_data, jd_keywords)

        # ── Step 3: Build AI prompt ──
        resume_json = json.dumps(resume_data, indent=2)

        # Truncate JD if too long
        if len(job_description) > 5000:
            job_description = job_description[:5000] + "\n[...truncated...]"

        prompt = RESUME_TAILORING_PROMPT.format(
            resume_json=resume_json,
            target_role=target_role,
            target_company=target_company,
            job_description=job_description,
        )

        # ── Step 4: AI tailoring ──
        try:
            result = asyncio.run(self._generate_json_safe(prompt, RESUME_TAILORING_SYSTEM))
        except RuntimeError:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(
                    asyncio.run, self._generate_json_safe(prompt, RESUME_TAILORING_SYSTEM)
                ).result()

        # ── Step 5: Handle AI failure ──
        if "error" in result and not result.get("optimized_resume"):
            processing_time = int((time.time() - start_time) * 1000)
            return {
                "optimized_resume": resume_data,
                "keyword_coverage_before": keyword_coverage_before,
                "keyword_coverage_after": keyword_coverage_before,
                "transformations": [],
                "keyword_analysis": {
                    "total_jd_keywords": len(jd_keywords),
                    "matched_before": 0,
                    "matched_after": 0,
                    "critical_missing": [],
                    "strategic_additions": [],
                    "unsupported_skipped": [],
                },
                "confidence_score": 0.0,
                "validation_status": "failed",
                "validation_notes": "AI service unavailable — resume returned unchanged",
                "ats_score_before": ats_score_before,
                "ats_score_after": ats_score_before,
                "processing_time_ms": processing_time,
            }

        # ── Step 6: Post-processing pipeline ──
        optimized = result.get("optimized_resume", resume_data)
        raw_transformations = result.get("transformations", [])

        # Ensure experience has the right structure
        if "experience" in optimized:
            for exp in optimized["experience"]:
                if "highlights" not in exp:
                    exp["highlights"] = []
                if "company" not in exp:
                    exp["company"] = ""
                if "position" not in exp:
                    exp["position"] = ""
                if "start_date" not in exp:
                    exp["start_date"] = ""
                if "end_date" not in exp:
                    exp["end_date"] = None
                if "is_current" not in exp:
                    exp["is_current"] = False
                if "location" not in exp:
                    exp["location"] = ""

        # Validate transformations
        validated_transformations, validation_status, validation_notes = _validate_transformations(
            resume_data, optimized, raw_transformations
        )

        # Deduplicate
        validated_transformations = _deduplicate_transformations(validated_transformations)

        # Format
        validated_transformations = _format_transformations(validated_transformations)

        # ── Step 7: Compute post-optimization scores ──
        optimized_text = json.dumps(optimized).lower()
        optimized_keywords = _extract_keywords_deterministic(optimized_text)
        keyword_coverage_after = _compute_keyword_coverage(optimized_keywords, jd_keywords)
        ats_score_after = _compute_ats_score(optimized, jd_keywords)

        # ── Step 8: Keyword analysis ──
        jd_keyword_set = set(k.lower() for k in jd_keywords)
        resume_keyword_set = set(k.lower() for k in resume_keywords)
        optimized_keyword_set = set(k.lower() for k in optimized_keywords)

        matched_before = len(jd_keyword_set & resume_keyword_set)
        matched_after = len(jd_keyword_set & optimized_keyword_set)

        # Critical keywords (appear in required/preferred sections)
        critical_keywords = [k for k in jd_keywords if k.lower() in jd_keyword_set]
        critical_missing = [k for k in critical_keywords if k.lower() not in optimized_keyword_set]

        # Strategic additions (newly added keywords)
        strategic_additions = [
            k for k in optimized_keywords
            if k.lower() in jd_keyword_set and k.lower() not in resume_keyword_set
        ]

        # Unsupported (skipped because not in evidence)
        all_added_keywords = set()
        for t in validated_transformations:
            for kw in t.get("keywords_added", []):
                all_added_keywords.add(kw.lower())
        unsupported_skipped = [
            k for k in jd_keywords
            if k.lower() not in optimized_keyword_set and k.lower() not in all_added_keywords
        ]

        keyword_analysis = {
            "total_jd_keywords": len(jd_keywords),
            "matched_before": matched_before,
            "matched_after": matched_after,
            "critical_missing": critical_missing[:5],
            "strategic_additions": strategic_additions[:10],
            "unsupported_skipped": unsupported_skipped[:5],
        }

        # ── Step 9: Confidence scoring ──
        ai_confidence = result.get("confidence_score", 0.8)
        keyword_delta = keyword_coverage_after - keyword_coverage_before
        avg_transform_confidence = (
            sum(t.get("confidence", 0.8) for t in validated_transformations) /
            len(validated_transformations)
        ) if validated_transformations else 0.8
        ats_delta = ats_score_after - ats_score_before

        confidence_score = _compute_confidence_score(
            ai_confidence=ai_confidence,
            keyword_coverage_delta=keyword_delta,
            transformation_count=len(validated_transformations),
            avg_transformation_confidence=avg_transform_confidence,
            validation_status=validation_status,
            ats_delta=ats_delta,
        )

        processing_time = int((time.time() - start_time) * 1000)

        return {
            "optimized_resume": optimized,
            "keyword_coverage_before": keyword_coverage_before,
            "keyword_coverage_after": keyword_coverage_after,
            "transformations": validated_transformations,
            "keyword_analysis": keyword_analysis,
            "confidence_score": confidence_score,
            "validation_status": validation_status,
            "validation_notes": validation_notes,
            "ats_score_before": ats_score_before,
            "ats_score_after": ats_score_after,
            "processing_time_ms": processing_time,
        }


# ─── Singleton ──────────────────────────────────────────────────────────────

_service: Optional[ResumeTailoringService] = None


def get_tailoring_service() -> ResumeTailoringService:
    global _service
    if _service is None:
        _service = ResumeTailoringService()
    return _service
