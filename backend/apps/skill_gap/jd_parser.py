"""
JD Intelligence Engine — structured parsing of job descriptions.

Extracts:
  - Role title and seniority level
  - Required vs preferred skills
  - Experience requirements
  - Key responsibilities
  - Qualifications/education

Uses regex patterns + the skill whitelist for accurate extraction.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple

from apps.ai_services.validators.skill_validator import (
    SKILL_WHITELIST,
    _ALL_SKILLS,
    _SKILL_TO_CATEGORY,
    _find_closest_skill,
)


# ─── Data Classes ───────────────────────────────────────────────────────────

@dataclass
class SkillRequirement:
    name: str
    canonical_name: str
    category: str
    importance: str  # "critical" | "important" | "nice_to_have"
    context: str  # surrounding text snippet
    confidence: float  # 0.0 - 1.0


@dataclass
class ExperienceRequirement:
    min_years: Optional[int]
    max_years: Optional[int]
    seniority_level: str  # "junior" | "mid" | "senior" | "lead" | "executive"
    raw_text: str


@dataclass
class ParsedJD:
    role_title: str
    experience_level: ExperienceRequirement
    required_skills: List[SkillRequirement]
    preferred_skills: List[SkillRequirement]
    responsibilities: List[str]
    qualifications: List[str]
    raw_sections: Dict[str, str]
    overall_confidence: float


# ─── Section Headers ────────────────────────────────────────────────────────

SECTION_PATTERNS = {
    "requirements": re.compile(
        r"^(?:requirements?|qualifications?|what\s+(?:you(?:'ll| will)|we(?:'re)?(?:'ll)?|the\s+candidate)\s+"
        r"(?:need|look|seek|require)|must[\s-]?have|required|key\s+requirements?|"
        r"minimum\s+qualifications?|basic\s+qualifications?)\s*:?\s*$",
        re.IGNORECASE | re.MULTILINE,
    ),
    "preferred": re.compile(
        r"^(?:preferred|nice[\s-]?to[\s-]?have|desired|bonus|plus|"
        r"preferred\s+qualifications?|ideal\s+candidate|it(?:'s| is)\s+a\s+plus)\s*:?\s*$",
        re.IGNORECASE | re.MULTILINE,
    ),
    "responsibilities": re.compile(
        r"^(?:responsibilities|what\s+you(?:'ll| will)\s+do|role\s+overview|about\s+the\s+role|"
        r"job\s+description|position\s+overview|day[\s-]?to[\s-]?day|key\s+responsibilities?|"
        r"your\s+impact|what\s+this\s+role\s+is\s+about)\s*:?\s*$",
        re.IGNORECASE | re.MULTILINE,
    ),
    "qualifications": re.compile(
        r"^(?:qualifications|education|background|experience|"
        r"who\s+you\s+are|about\s+you|what\s+we(?:'re)?(?:'ll)?\s+look\s+for)\s*:?\s*$",
        re.IGNORECASE | re.MULTILINE,
    ),
}

# ─── Role Title Patterns ────────────────────────────────────────────────────

ROLE_TITLE_PATTERNS = [
    # "Job Title: Senior Software Engineer"
    re.compile(r"(?:job\s+title|position|role)\s*:\s*(.+?)(?:\n|$)", re.IGNORECASE),
    # First line often is the title
    re.compile(r"^([A-Z][A-Za-z\s\-\+/]+(?:Engineer|Developer|Manager|Architect|Lead|Director|"
               r"Analyst|Scientist|Designer|Consultant|Specialist|Coordinator|"
               r"Administrator|Officer|VP|Head|Principal|Staff|Senior|Junior|"
               r"Intern|Associate|Fellow))\s*$", re.MULTILINE),
]

# ─── Seniority Patterns ─────────────────────────────────────────────────────

SENIORITY_KEYWORDS = {
    "executive": ["vp", "vice president", "chief", "cio", "cto", "ceo", "cco", "cro",
                  "head of", "director", "partner", "principal engineer"],
    "lead": ["staff engineer", "principal engineer", "tech lead", "team lead",
             "engineering lead", "lead engineer", "architect", "distinguished"],
    "senior": ["senior", "sr.", "sr ", "experienced", "seasoned"],
    "mid": ["mid-level", "mid level", "intermediate", "3-5 years", "3 to 5 years",
            "2-5 years", "4-7 years"],
    "junior": ["junior", "jr.", "jr ", "entry level", "entry-level", "graduate",
               "intern", "associate", "0-2 years", "0 to 2 years", "1-3 years"],
}

# ─── Experience Year Patterns ───────────────────────────────────────────────

YEAR_PATTERNS = [
    re.compile(r"(\d{1,2})\+?\s*(?:to|-)\s*(\d{1,2})\s*(?:\+\s*)?years?", re.IGNORECASE),
    re.compile(r"(\d{1,2})\+?\s*years?(?:\s+of)?\s*(?:experience|exp)?", re.IGNORECASE),
    re.compile(r"at\s+least\s+(\d{1,2})\s*years?", re.IGNORECASE),
]

# ─── Skill Mention Patterns ─────────────────────────────────────────────────

SKILL_MENTION_PATTERNS = [
    # "proficient in React, Vue, Angular"
    re.compile(r"proficient?\s+in\s+(.+?)(?:\.|;|,?\s*(?:and|or)\s+(?:have|with|to)|\n)", re.IGNORECASE),
    # "experience with Python, Django, PostgreSQL"
    re.compile(r"experience\s+(?:with|in|using)\s+(.+?)(?:\.|;|\n|$)", re.IGNORECASE),
    # "knowledge of Kubernetes, Docker, AWS"
    re.compile(r"knowledge\s+of\s+(.+?)(?:\.|;|\n|$)", re.IGNORECASE),
    # "familiarity with React, TypeScript"
    re.compile(r"familiar(?:ity)?\s+with\s+(.+?)(?:\.|;|\n|$)", re.IGNORECASE),
    # "working knowledge of Java"
    re.compile(r"working\s+knowledge\s+of\s+(.+?)(?:\.|;|\n|$)", re.IGNORECASE),
    # "understanding of CI/CD, DevOps"
    re.compile(r"understanding\s+of\s+(.+?)(?:\.|;|\n|$)", re.IGNORECASE),
    # "background in machine learning"
    re.compile(r"background\s+in\s+(.+?)(?:\.|;|\n|$)", re.IGNORECASE),
    # "skills in Figma, Sketch"
    re.compile(r"skills?\s+in\s+(.+?)(?:\.|;|\n|$)", re.IGNORECASE),
    # "hands-on experience with Terraform"
    re.compile(r"hands[\s-]?on\s+experience\s+(?:with|in)\s+(.+?)(?:\.|;|\n|$)", re.IGNORECASE),
    # "ability to work with React, Node.js"
    re.compile(r"ability\s+to\s+(?:work|use|build|write|develop)\s+(?:with|in|using)\s+(.+?)(?:\.|;|\n|$)", re.IGNORECASE),
    # "X required" or "X preferred"
    re.compile(r"([A-Za-z][A-Za-z\s\+\#\.]{1,40})\s*(?:required|must\s+have|essential)", re.IGNORECASE),
    re.compile(r"([A-Za-z][A-Za-z\s\+\#\.]{1,40})\s*(?:preferred|desired|bonus|plus|advantageous)", re.IGNORECASE),
    # Comma-separated skill lists: "React, Vue.js, Angular, and Svelte"
    re.compile(r"(?:including|such\s+as|like|e\.g\.?)\s*:?\s*(.+?)(?:\.|;|\n|$)", re.IGNORECASE),
]

# ─── Inline Bullet Pattern ──────────────────────────────────────────────────

BULLET_PATTERNS = [
    re.compile(r"^\s*[\-\*•]\s+(.+)$", re.MULTILINE),
    re.compile(r"^\s*\d+[\.\)]\s+(.+)$", re.MULTILINE),
]


# ─── Core Parser ────────────────────────────────────────────────────────────

def _split_sections(text: str) -> Dict[str, str]:
    """Split JD text into named sections based on common headers."""
    sections: Dict[str, str] = {"raw": text}
    lines = text.split("\n")

    current_section = "header"
    current_content: List[str] = []

    for line in lines:
        stripped = line.strip()
        matched_section = None

        for section_name, pattern in SECTION_PATTERNS.items():
            if pattern.match(stripped):
                matched_section = section_name
                break

        if matched_section:
            if current_content:
                sections[current_section] = "\n".join(current_content).strip()
            current_section = matched_section
            current_content = []
        else:
            current_content.append(line)

    if current_content:
        sections[current_section] = "\n".join(current_content).strip()

    return sections


def _extract_role_title(text: str, sections: Dict[str, str]) -> str:
    """Extract the job role title from the JD."""
    for pattern in ROLE_TITLE_PATTERNS:
        match = pattern.search(text)
        if match:
            title = match.group(1).strip()
            if len(title) > 5 and len(title) < 100:
                return title

    first_line = text.strip().split("\n")[0].strip()
    if len(first_line) < 80 and not first_line.endswith("."):
        return first_line

    return "Unknown Role"


def _detect_seniority(text: str) -> Tuple[str, float]:
    """Detect seniority level from text. Returns (level, confidence)."""
    text_lower = text.lower()

    for level in ["executive", "lead", "senior", "mid", "junior"]:
        keywords = SENIORITY_KEYWORDS[level]
        for keyword in keywords:
            if keyword in text_lower:
                confidence = 0.9 if level in text_lower[:200] else 0.7
                return level, confidence

    return "mid", 0.4


def _extract_experience_years(text: str) -> Tuple[Optional[int], Optional[int], str]:
    """Extract year requirements from text."""
    for pattern in YEAR_PATTERNS:
        match = pattern.search(text)
        if match:
            groups = match.groups()
            if len(groups) == 2:
                return int(groups[0]), int(groups[1]), match.group(0)
            elif len(groups) == 1:
                years = int(groups[0])
                return years, None, match.group(0)

    return None, None, ""


def _extract_skills_from_text(
    text: str,
    importance: str,
    section_context: str,
) -> List[SkillRequirement]:
    """Extract skill mentions from a section of text."""
    found_skills: Dict[str, SkillRequirement] = {}

    # Try structured patterns first
    for pattern in SKILL_MENTION_PATTERNS:
        for match in pattern.finditer(text):
            skill_text = match.group(1) if match.lastindex else match.group(0)
            # Split by commas, "and", "or"
            raw_skills = re.split(r",\s*|\s+and\s+|\s+or\s+", skill_text)
            for raw in raw_skills:
                raw = raw.strip().strip(".;")
                if not raw or len(raw) < 2 or len(raw) > 50:
                    continue
                _add_skill_if_valid(raw, importance, section_context, found_skills)

    # Fallback: scan for any whitelist skills mentioned in the text
    text_lower = text.lower()
    for known_skill in _ALL_SKILLS:
        if len(known_skill) < 3:
            continue
        # Word boundary check using escaped skill name
        escaped = re.escape(known_skill)
        pattern = r"(?:^|[\s,;\.\-/\(\)])" + escaped + r"(?:[\s,;\.\-/\(\)]|$)"
        if re.search(pattern, text_lower):
            if known_skill not in found_skills:
                canonical = known_skill
                category = _SKILL_TO_CATEGORY.get(known_skill, "Other")
                found_skills[known_skill] = SkillRequirement(
                    name=known_skill.title(),
                    canonical_name=canonical,
                    category=category,
                    importance=importance,
                    context=section_context,
                    confidence=0.75,
                )

    return list(found_skills.values())


def _add_skill_if_valid(
    raw_name: str,
    importance: str,
    context: str,
    found_skills: Dict[str, SkillRequirement],
) -> None:
    """Validate a raw skill name and add to found_skills if valid."""
    cleaned = re.sub(r"[^A-Za-z0-9\+\#\.\-\s]", "", raw_name).strip()
    if not cleaned or len(cleaned) < 2:
        return

    # Filter out non-skill noise
    noise_words = {"the", "and", "for", "with", "from", "that", "this", "have", "has",
                   "are", "was", "were", "been", "being", "will", "would", "could",
                   "should", "may", "might", "must", "shall", "can", "need", "dare",
                   "ought", "used", "to", "of", "in", "on", "at", "by", "up", "out",
                   "off", "over", "under", "again", "further", "then", "once", "here",
                   "there", "when", "where", "why", "how", "all", "both", "each",
                   "few", "more", "most", "other", "some", "such", "no", "not",
                   "only", "own", "same", "so", "than", "too", "very", "just",
                   "don", "now", "wrong", "rong"}
    words = cleaned.lower().split()
    if all(w in noise_words for w in words):
        return
    # Filter out multi-word noise
    if len(words) > 4:
        return

    match = _find_closest_skill(cleaned)
    if match is None:
        return

    canonical, distance = match
    category = _SKILL_TO_CATEGORY.get(canonical, "Other")
    confidence = 1.0 if distance == 0 else (0.85 if distance == 1 else 0.7)

    if canonical not in found_skills:
        found_skills[canonical] = SkillRequirement(
            name=cleaned.title() if distance > 0 else canonical.title(),
            canonical_name=canonical,
            category=category,
            importance=importance,
            context=context,
            confidence=confidence,
        )


def _extract_bullets(text: str) -> List[str]:
    """Extract bullet-point items from text."""
    bullets = []
    for pattern in BULLET_PATTERNS:
        for match in pattern.finditer(text):
            content = match.group(1).strip()
            if len(content) > 10:
                bullets.append(content)
    return bullets


def _compute_overall_confidence(parsed: ParsedJD) -> float:
    """Compute overall confidence score for the parsing."""
    scores = []

    # Role title confidence
    if parsed.role_title != "Unknown Role":
        scores.append(0.9)
    else:
        scores.append(0.3)

    # Experience level confidence
    scores.append(parsed.experience_level.min_years is not None and 0.8 or 0.5)

    # Skills confidence
    total_skills = len(parsed.required_skills) + len(parsed.preferred_skills)
    if total_skills >= 5:
        scores.append(0.85)
    elif total_skills >= 2:
        scores.append(0.7)
    elif total_skills >= 1:
        scores.append(0.5)
    else:
        scores.append(0.3)

    # Section parsing confidence
    if len(parsed.raw_sections) >= 3:
        scores.append(0.8)
    else:
        scores.append(0.5)

    return round(sum(scores) / len(scores), 2) if scores else 0.5


# ─── Public API ─────────────────────────────────────────────────────────────

def parse_job_description(jd_text: str) -> ParsedJD:
    """
    Parse a job description into structured data.

    This is the main entry point. It:
    1. Splits the JD into sections
    2. Extracts role title, seniority, experience
    3. Identifies required vs preferred skills
    4. Extracts responsibilities and qualifications
    5. Returns structured ParsedJD with confidence scores
    """
    if not jd_text or not jd_text.strip():
        return ParsedJD(
            role_title="Unknown Role",
            experience_level=ExperienceRequirement(
                min_years=None, max_years=None,
                seniority_level="mid", raw_text=""
            ),
            required_skills=[], preferred_skills=[],
            responsibilities=[], qualifications=[],
            raw_sections={}, overall_confidence=0.0,
        )

    sections = _split_sections(jd_text)
    role_title = _extract_role_title(jd_text, sections)

    # Seniority and experience
    seniority, sen_confidence = _detect_seniority(jd_text)
    min_years, max_years, year_text = _extract_experience_years(jd_text)
    experience = ExperienceRequirement(
        min_years=min_years,
        max_years=max_years,
        seniority_level=seniority,
        raw_text=year_text,
    )

    # Skills from requirements section
    required_section = sections.get("requirements", "")
    preferred_section = sections.get("preferred", "")
    raw_section = sections.get("raw", jd_text)

    required_skills = _extract_skills_from_text(
        required_section or raw_section,
        importance="critical",
        section_context="requirements",
    )

    preferred_skills = _extract_skills_from_text(
        preferred_section,
        importance="nice_to_have",
        section_context="preferred",
    )

    # Also scan full text for additional skill mentions (mark as "important")
    all_text_skills = _extract_skills_from_text(
        jd_text,
        importance="important",
        section_context="full_text",
    )

    # Merge: required > preferred > full_text (don't overwrite higher importance)
    required_map = {s.canonical_name: s for s in required_skills}
    preferred_map = {s.canonical_name: s for s in preferred_skills}

    for skill in all_text_skills:
        if skill.canonical_name not in required_map and skill.canonical_name not in preferred_map:
            skill.importance = "important"
            preferred_map[skill.canonical_name] = skill

    # Deduplicate: remove skills that appear in both required and preferred
    # Also merge aliases (e.g., html5 -> html, css3 -> css, next -> next.js)
    ALIAS_MAP = {
        "html5": "html",
        "css3": "css",
        "next": "next.js",
        "nuxt": "nuxt.js",
        "node": "node.js",
        "reactjs": "react",
        "vuejs": "vue",
        "angularjs": "angular",
        "cicd pipelines": "ci/cd",
    }

    # Merge required aliases
    for alias, canonical in ALIAS_MAP.items():
        if alias in required_map and canonical in required_map:
            # Keep the one with higher importance
            del required_map[alias]
        elif alias in required_map:
            skill = required_map.pop(alias)
            skill.canonical_name = canonical
            skill.name = canonical.title()
            required_map[canonical] = skill

    # Merge preferred aliases
    for alias, canonical in ALIAS_MAP.items():
        if alias in preferred_map and canonical in preferred_map:
            del preferred_map[alias]
        elif alias in preferred_map:
            skill = preferred_map.pop(alias)
            skill.canonical_name = canonical
            skill.name = canonical.title()
            preferred_map[canonical] = skill

    # Remove skills that appear in both required and preferred
    for name in list(preferred_map.keys()):
        if name in required_map:
            del preferred_map[name]

    # Remove noise entries (single characters, generic terms)
    NOISE_SKILLS = {"r", "c", "s", "v", "f#", "go", "dart", "lua", "php", "ruby", "java"}
    for name in list(required_map.keys()):
        if name in NOISE_SKILLS:
            del required_map[name]
    for name in list(preferred_map.keys()):
        if name in NOISE_SKILLS:
            del preferred_map[name]

    # Responsibilities and qualifications
    responsibilities = _extract_bullets(sections.get("responsibilities", ""))
    qualifications = _extract_bullets(sections.get("qualifications", ""))

    parsed = ParsedJD(
        role_title=role_title,
        experience_level=experience,
        required_skills=list(required_map.values()),
        preferred_skills=list(preferred_map.values()),
        responsibilities=responsibilities,
        qualifications=qualifications,
        raw_sections=sections,
        overall_confidence=0.0,
    )

    parsed.overall_confidence = _compute_overall_confidence(parsed)

    return parsed


def parse_jd_to_dict(jd_text: str) -> dict:
    """Parse JD and return as dictionary for JSON serialization."""
    parsed = parse_job_description(jd_text)
    return {
        "role_title": parsed.role_title,
        "experience_level": {
            "min_years": parsed.experience_level.min_years,
            "max_years": parsed.experience_level.max_years,
            "seniority_level": parsed.experience_level.seniority_level,
            "raw_text": parsed.experience_level.raw_text,
        },
        "required_skills": [
            {
                "name": s.name,
                "canonical_name": s.canonical_name,
                "category": s.category,
                "importance": s.importance,
                "context": s.context,
                "confidence": s.confidence,
            }
            for s in parsed.required_skills
        ],
        "preferred_skills": [
            {
                "name": s.name,
                "canonical_name": s.canonical_name,
                "category": s.category,
                "importance": s.importance,
                "context": s.context,
                "confidence": s.confidence,
            }
            for s in parsed.preferred_skills
        ],
        "responsibilities": parsed.responsibilities,
        "qualifications": parsed.qualifications,
        "overall_confidence": parsed.overall_confidence,
    }
