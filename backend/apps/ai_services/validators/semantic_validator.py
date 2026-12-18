"""
Semantic Similarity Validator — detects AI-inflated experience.

Threat model:
    - AI invents quantified achievements (e.g., "increased revenue by 500%")
    - AI fabricates team sizes and project scopes
    - AI uses impossible metrics (e.g., "managed 10,000 person team")
    - AI copies/pastes generic achievement templates
    - AI creates bullet points that are semantically identical (duplicated content)

Strategy:
    1. Regex-based metric plausibility checks
    2. Cross-field consistency (years_experience vs actual entries)
    3. Duplicate content detection via Jaccard similarity
    4. Template pattern detection (generic phrasing)
    5. Impossible claim detection
"""

from __future__ import annotations

import re
from collections import Counter
from typing import Any, Dict, List, Optional, Set, Tuple

from .base import (
    BaseValidator,
    ValidationCode,
    ValidationSeverity,
    ValidationResult,
)


# ─── Metric Plausibility Rules ──────────────────────────────────────────────

_IMPOSSIBLE_PATTERNS = [
    # Team sizes
    (re.compile(r"managed\s+(?:a\s+)?(?:team\s+of\s+)?(\d{4,})\s+(?:person|people|employee|member|engineer)", re.I),
     "Team sizes above 1000 are unusual — verify the number"),
    # Revenue percentages
    (re.compile(r"increased\s+(?:revenue|sales|profit)\s+by\s+(\d{3,})%", re.I),
     "Revenue increases above 500% are extraordinary — verify the metric"),
    # User counts
    (re.compile(r"(?:built|created|launched)\s+.*?(\d{8,})\s+(?:user|customer|client)", re.I),
     "User counts above 100M for a single person's work are implausible"),
    # Cost savings
    (re.compile(r"(?:saved|reduced|cut)\s+(?:costs?|expenses?|spending)\s+by\s+\$?(\d{7,})", re.I),
     "Savings above $10M are extraordinary — verify the amount"),
    # Years of experience in a single bullet
    (re.compile(r"(?:led|managed|directed)\s+.*?for\s+(\d{2,})\s+years", re.I),
     "Leading something for 10+ years in a single bullet is unusual"),
]

_QUESTIONABLE_PATTERNS = [
    # Round numbers (often fabricated)
    (re.compile(r"\b increased .* by (?:100|200|300|500|1000)%\b", re.I),
     "Round percentage increases may be estimates — consider providing exact figures"),
    (re.compile(r"\b saved \$?(?:1m|2m|5m|10m|50m|100m)\b", re.I),
     "Round dollar amounts in millions may be estimates"),
    # Vague large numbers
    (re.compile(r"(?:hundreds|thousands|millions)\s+of\s+(?:users?|customers?|dollars?)", re.I),
     "Vague large numbers like 'hundreds of thousands' are less credible than specific figures"),
]

# ─── Template Detection ─────────────────────────────────────────────────────

_GENERIC_BULLET_STARTERS = {
    "responsible for",
    "helped with",
    "worked on",
    "assisted with",
    "was involved in",
    "part of a team that",
    "contributed to",
    "participated in",
    "supported",
    "handled",
    "took care of",
    "managed various",
    "did various",
    "performed various",
    "carried out",
    "executed",
}

_TEMPLATE_PHRASES = {
    "leveraged cutting-edge",
    "utilized state-of-the-art",
    "spearheaded innovative",
    "orchestrated transformative",
    "revolutionized the",
    "disrupted the industry",
    "world-class",
    "best-in-class",
    "game-changing",
    "next-generation",
    "synergized cross-functional",
    "drove strategic initiatives",
    "drive strategic initiatives",
    "delivered exceptional results",
    "deliver exceptional results",
    "exceeded expectations",
    "exceed expectations",
    "results-driven professional",
    "detail-oriented professional",
    "team player with a proven track record",
}


# ─── Similarity Helpers ─────────────────────────────────────────────────────

def _tokenize(text: str) -> Set[str]:
    """Simple word tokenization for similarity comparison."""
    return set(re.findall(r"\b[a-z]{2,}\b", text.lower()))


def _jaccard_similarity(s1: Set[str], s2: Set[str]) -> float:
    """Compute Jaccard similarity between two token sets."""
    if not s1 and not s2:
        return 1.0
    intersection = s1 & s2
    union = s1 | s2
    return len(intersection) / len(union) if union else 0.0


def _bigrams(text: str) -> List[str]:
    """Extract character bigrams for fuzzy matching."""
    words = text.lower().split()
    return [f"{words[i]} {words[i+1]}" for i in range(len(words) - 1)]


# ─── Validator ───────────────────────────────────────────────────────────────

class SemanticSimilarityValidator(BaseValidator):
    """
    Detects inflated, fabricated, or duplicated content in AI-generated resume data.

    This is the LAST validator in the pipeline — it catches subtle issues
    that structural validators miss.
    """

    name = "semantic_similarity"
    description = "Detects inflated metrics, duplicate content, and template patterns"

    DUPLICATE_THRESHOLD = 0.7  # Jaccard similarity above this = duplicate
    TEMPLATE_THRESHOLD = 0.5   # Fraction of template phrases to flag

    def validate(self, data: Dict[str, Any], context: Optional[Dict[str, Any]] = None) -> ValidationResult:
        start = self._start_timer()
        result = ValidationResult(validator_name=self.name)

        # Validate experience highlights
        experience = data.get("experience", [])
        if isinstance(experience, list):
            self._validate_experience_content(experience, data, result)

        # Validate summary
        summary = data.get("summary", "")
        if summary:
            self._validate_summary(summary, result)

        # Validate projects
        projects = data.get("projects", [])
        if isinstance(projects, list):
            self._validate_projects(projects, result)

        # Cross-validate years of experience vs actual entries
        self._validate_experience_vs_years(data, result)

        result.processing_time_ms = self._elapsed_ms(start)
        return result

    def _validate_experience_content(
        self,
        experience: List[Dict[str, Any]],
        full_data: Dict[str, Any],
        result: ValidationResult,
    ) -> None:
        """Check experience entries for inflated metrics, duplicates, templates."""
        all_highlights: List[Tuple[int, str]] = []

        for idx, exp in enumerate(experience):
            if not isinstance(exp, dict):
                continue

            highlights = exp.get("highlights", [])
            if not isinstance(highlights, list):
                continue

            field_path = f"experience[{idx}].highlights"

            for h_idx, highlight in enumerate(highlights):
                if not isinstance(highlight, str) or not highlight.strip():
                    continue

                highlight = highlight.strip()
                all_highlights.append((idx, highlight))

                # ── Impossible metrics ──
                for pattern, message in _IMPOSSIBLE_PATTERNS:
                    match = pattern.search(highlight)
                    if match:
                        result.add_finding(self._make_finding(
                            code=ValidationCode.SEMANTIC_EXPERIENCE_INFLATED,
                            severity=ValidationSeverity.HIGH,
                            message=f"Suspicious metric in '{highlight[:80]}...': {message}",
                            field_path=f"{field_path}[{h_idx}]",
                            suggested_fix="Verify this metric is accurate",
                            metric_value=match.group(1) if match.lastindex else None,
                        ))
                        break

                # ── Questionable patterns ──
                for pattern, message in _QUESTIONABLE_PATTERNS:
                    if pattern.search(highlight):
                        result.add_finding(self._make_finding(
                            code=ValidationCode.SEMANTIC_EXPERIENCE_INFLATED,
                            severity=ValidationSeverity.MEDIUM,
                            message=f"Potentially inflated metric in '{highlight[:80]}...': {message}",
                            field_path=f"{field_path}[{h_idx}]",
                            suggested_fix="Provide exact figures when possible",
                        ))
                        break

                # ── Generic/template bullet detection ──
                highlight_lower = highlight.lower().strip()
                for starter in _GENERIC_BULLET_STARTERS:
                    if highlight_lower.startswith(starter):
                        result.add_finding(self._make_finding(
                            code=ValidationCode.SEMANTIC_UNVERIFIABLE_CLAIM,
                            severity=ValidationSeverity.MEDIUM,
                            message=f"Generic bullet point detected: '{highlight[:80]}...'",
                            field_path=f"{field_path}[{h_idx}]",
                            suggested_fix="Start with a strong action verb and include quantified results",
                        ))
                        break

                # ── Template phrase detection ──
                template_count = sum(1 for phrase in _TEMPLATE_PHRASES if phrase in highlight_lower)
                if template_count >= 2:
                    result.add_finding(self._make_finding(
                        code=ValidationCode.SEMANTIC_UNVERIFIABLE_CLAIM,
                        severity=ValidationSeverity.MEDIUM,
                        message=f"Template phrases detected in bullet ({template_count} generic phrases found): '{highlight[:80]}...'",
                        field_path=f"{field_path}[{h_idx}]",
                        suggested_fix="Replace generic template phrases with specific achievements",
                    ))

                # ── Length check ──
                word_count = len(highlight.split())
                if word_count > 40:
                    result.add_finding(self._make_finding(
                        code=ValidationCode.SEMANTIC_LENGTH_ABUSE,
                        severity=ValidationSeverity.LOW,
                        message=f"Bullet point is too long ({word_count} words) — aim for 15-25 words",
                        field_path=f"{field_path}[{h_idx}]",
                        suggested_fix="Condense to a single, impactful sentence",
                    ))

        # ── Duplicate detection across all highlights ──
        self._detect_duplicates(all_highlights, result)

    def _detect_duplicates(
        self,
        highlights: List[Tuple[int, str]],
        result: ValidationResult,
    ) -> None:
        """Detect semantically duplicate bullet points."""
        seen: List[Tuple[int, str, Set[str]]] = []

        for exp_idx, text in highlights:
            tokens = _tokenize(text)
            for prev_exp_idx, prev_text, prev_tokens in seen:
                similarity = _jaccard_similarity(tokens, prev_tokens)
                if similarity >= self.DUPLICATE_THRESHOLD:
                    result.add_finding(self._make_finding(
                        code=ValidationCode.SEMANTIC_UNVERIFIABLE_CLAIM,
                        severity=ValidationSeverity.MEDIUM,
                        message=f"Duplicate bullet points detected (similarity: {similarity:.0%}): '{text[:60]}...' ≈ '{prev_text[:60]}...'",
                        field_path=f"experience[{exp_idx}] / experience[{prev_exp_idx}]",
                        suggested_fix="Replace one with a different achievement",
                    ))
            seen.append((exp_idx, text, tokens))

    def _validate_summary(self, summary: str, result: ValidationResult) -> None:
        """Check summary for template patterns and length issues."""
        summary_lower = summary.lower()

        # Template phrase detection
        template_count = sum(1 for phrase in _TEMPLATE_PHRASES if phrase in summary_lower)
        if template_count >= 3:
            result.add_finding(self._make_finding(
                code=ValidationCode.SEMANTIC_UNVERIFIABLE_CLAIM,
                severity=ValidationSeverity.MEDIUM,
                message=f"Summary contains {template_count} generic template phrases",
                field_path="summary",
                suggested_fix="Replace template phrases with specific accomplishments",
            ))

        # Length
        word_count = len(summary.split())
        if word_count > 100:
            result.add_finding(self._make_finding(
                code=ValidationCode.SEMANTIC_LENGTH_ABUSE,
                severity=ValidationSeverity.LOW,
                message=f"Summary is too long ({word_count} words) — aim for 50-80 words",
                field_path="summary",
                suggested_fix="Condense to 3-4 impactful sentences",
            ))

    def _validate_projects(
        self, projects: List[Dict[str, Any]], result: ValidationResult
    ) -> None:
        """Check project entries for inflated claims."""
        for idx, project in enumerate(projects):
            if not isinstance(project, dict):
                continue

            highlights = project.get("highlights", [])
            if not isinstance(highlights, list):
                continue

            field_path = f"projects[{idx}].highlights"

            for h_idx, highlight in enumerate(highlights):
                if not isinstance(highlight, str):
                    continue

                for pattern, message in _IMPOSSIBLE_PATTERNS:
                    if pattern.search(highlight):
                        result.add_finding(self._make_finding(
                            code=ValidationCode.SEMANTIC_EXPERIENCE_INFLATED,
                            severity=ValidationSeverity.MEDIUM,
                            message=f"Suspicious project metric: '{highlight[:80]}...' — {message}",
                            field_path=f"{field_path}[{h_idx}]",
                        ))
                        break

    def _validate_experience_vs_years(
        self, data: Dict[str, Any], result: ValidationResult
    ) -> None:
        """Cross-validate that years of experience claim matches actual entries."""
        experience = data.get("experience", [])
        if not isinstance(experience, list) or len(experience) == 0:
            return

        # Count actual experience entries
        entry_count = sum(1 for e in experience if isinstance(e, dict))

        # If there are many entries but each has very short dates, it might be fabricated
        short_entries = 0
        for exp in experience:
            if not isinstance(exp, dict):
                continue
            start = exp.get("start_date", "")
            end = exp.get("end_date", "") or ("present" if exp.get("is_current") else "")
            if start and end:
                # Rough year count
                start_year = re.search(r"\d{4}", start)
                end_year = re.search(r"\d{4}", end) or (re.search(r"\d{4}", "2026") if "present" in end.lower() else None)
                if start_year and end_year:
                    span = int(end_year.group()) - int(start_year.group())
                    if 0 < span <= 1:
                        short_entries += 1

        if short_entries >= 3 and entry_count >= 5:
            result.add_finding(self._make_finding(
                code=ValidationCode.SEMANTIC_EXPERIENCE_INFLATED,
                severity=ValidationSeverity.MEDIUM,
                message=f"Multiple very short (< 1 year) experience entries ({short_entries} of {entry_count}) — may indicate fabricated roles",
                field_path="experience",
                suggested_fix="Ensure each experience entry represents a real position",
            ))
