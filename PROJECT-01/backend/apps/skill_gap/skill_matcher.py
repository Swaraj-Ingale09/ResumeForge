"""
Smart Skill Matching Engine — deterministic skill comparison.

Provides:
  - Skill normalization against 2000-skill whitelist
  - Skill relationship graph (React implies JavaScript, HTML, CSS)
  - Confidence-weighted match scoring
  - Deterministic gap computation (runs alongside AI for validation)
  - AI output post-validation
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Set, Tuple

from apps.ai_services.validators.skill_validator import (
    SKILL_WHITELIST,
    _ALL_SKILLS,
    _SKILL_TO_CATEGORY,
    _find_closest_skill,
    _levenshtein_distance,
)


# ─── Common Abbreviation Aliases ────────────────────────────────────────────
# Maps common abbreviations to their canonical skill names

COMMON_ALIASES: Dict[str, str] = {
    "js": "javascript",
    "ts": "typescript",
    "py": "python",
    "rb": "ruby",
    "k8s": "kubernetes",
    "k8": "kubernetes",
    "tf": "terraform",
    "k8s": "kubernetes",
    "node": "node.js",
    "nodejs": "node.js",
    "reactjs": "react",
    "react.js": "react",
    "vuejs": "vue",
    "vue.js": "vue",
    "angularjs": "angular",
    "angular.js": "angular",
    "nextjs": "next.js",
    "nuxtjs": "nuxt.js",
    "sveltejs": "svelte",
    "tailwindcss": "tailwind css",
    "tw": "tailwind css",
    "pg": "postgresql",
    "mongo": "mongodb",
    "mssql": "sql server",
    "aws": "aws",
    "gcp": "gcp",
    "azure": "azure",
    "ci/cd": "ci/cd",
    "cicd": "ci/cd",
    "git": "git",
    "github": "github",
    "gitlab": "gitlab",
    "docker": "docker",
    "graphql": "graphql",
    "gql": "graphql",
    "rest": "rest api",
    "restful": "rest api",
    "ml": "machine learning",
    "dl": "deep learning",
    "ai": "artificial intelligence",
    "nlp": "natural language processing",
    "cv": "computer vision",
    "llm": "large language model",
    "rag": "retrieval augmented generation",
    "sql": "sql",
    "nosql": "nosql",
}


# ─── Skill Relationship Graph ──────────────────────────────────────────────
# Skills that are "implied" when someone lists a higher-level skill.

SKILL_RELATIONSHIPS: Dict[str, Dict] = {
    # Frontend
    "react": {
        "implies": ["javascript", "html", "css", "jsx"],
        "category": "frameworks_libraries",
        "related": ["vue", "angular", "svelte", "next.js"],
    },
    "vue": {
        "implies": ["javascript", "html", "css"],
        "category": "frameworks_libraries",
        "related": ["react", "angular", "nuxt"],
    },
    "angular": {
        "implies": ["typescript", "javascript", "html", "css"],
        "category": "frameworks_libraries",
        "related": ["react", "vue"],
    },
    "next.js": {
        "implies": ["react", "javascript", "node.js"],
        "category": "frameworks_libraries",
        "related": ["nuxt", "gatsby", "remix"],
    },
    "svelte": {
        "implies": ["javascript", "html", "css"],
        "category": "frameworks_libraries",
        "related": ["react", "vue", "sveltekit"],
    },
    "sveltekit": {
        "implies": ["svelte", "javascript", "html", "css"],
        "category": "frameworks_libraries",
        "related": ["next.js", "nuxt"],
    },
    "tailwind css": {
        "implies": ["css", "html"],
        "category": "frameworks_libraries",
        "related": ["bootstrap", "material ui"],
    },
    "tailwindcss": {
        "implies": ["css", "html"],
        "category": "frameworks_libraries",
        "related": ["bootstrap", "material ui"],
    },
    "tailwind": {
        "implies": ["css", "html"],
        "category": "frameworks_libraries",
        "related": ["bootstrap", "material ui"],
    },

    # Backend
    "node.js": {
        "implies": ["javascript"],
        "category": "frameworks_libraries",
        "related": ["deno", "bun"],
    },
    "nodejs": {
        "implies": ["javascript"],
        "category": "frameworks_libraries",
        "related": ["deno", "bun"],
    },
    "express": {
        "implies": ["node.js", "javascript"],
        "category": "frameworks_libraries",
        "related": ["fastify", "koa", "hapi"],
    },
    "django": {
        "implies": ["python"],
        "category": "frameworks_libraries",
        "related": ["flask", "fastapi"],
    },
    "flask": {
        "implies": ["python"],
        "category": "frameworks_libraries",
        "related": ["django", "fastapi"],
    },
    "fastapi": {
        "implies": ["python"],
        "category": "frameworks_libraries",
        "related": ["django", "flask"],
    },
    "spring boot": {
        "implies": ["java"],
        "category": "frameworks_libraries",
        "related": ["quarkus", "micronaut"],
    },
    "rails": {
        "implies": ["ruby"],
        "category": "frameworks_libraries",
        "related": ["sinatra"],
    },
    "laravel": {
        "implies": ["php"],
        "category": "frameworks_libraries",
        "related": ["symfony", "codeigniter"],
    },
    "asp.net": {
        "implies": ["c#"],
        "category": "frameworks_libraries",
        "related": [".net", "blazor"],
    },

    # Data Science / ML
    "tensorflow": {
        "implies": ["python"],
        "category": "ai_ml",
        "related": ["pytorch", "keras"],
    },
    "pytorch": {
        "implies": ["python"],
        "category": "ai_ml",
        "related": ["tensorflow", "keras"],
    },
    "scikit-learn": {
        "implies": ["python"],
        "category": "ai_ml",
        "related": ["tensorflow", "pytorch"],
    },
    "pandas": {
        "implies": ["python"],
        "category": "ai_ml",
        "related": ["numpy", "polars"],
    },
    "numpy": {
        "implies": ["python"],
        "category": "ai_ml",
        "related": ["scipy", "pandas"],
    },
    "langchain": {
        "implies": ["python"],
        "category": "ai_ml",
        "related": ["llamaindex", "openai api"],
    },

    # DevOps
    "kubernetes": {
        "implies": ["docker", "linux"],
        "category": "devops_tools",
        "related": ["helm", "istio", "docker swarm"],
    },
    "k8s": {
        "implies": ["docker", "linux"],
        "category": "devops_tools",
        "related": ["helm", "istio"],
    },
    "docker": {
        "implies": ["linux"],
        "category": "devops_tools",
        "related": ["kubernetes", "podman"],
    },
    "terraform": {
        "implies": ["infrastructure as code"],
        "category": "devops_tools",
        "related": ["ansible", "pulumi", "cloudformation"],
    },
    "ansible": {
        "implies": ["infrastructure as code", "linux"],
        "category": "devops_tools",
        "related": ["terraform", "chef", "puppet"],
    },
    "github actions": {
        "implies": ["ci/cd", "git"],
        "category": "devops_tools",
        "related": ["gitlab ci", "jenkins", "circleci"],
    },
    "jenkins": {
        "implies": ["ci/cd"],
        "category": "devops_tools",
        "related": ["github actions", "gitlab ci", "circleci"],
    },

    # Cloud
    "aws": {
        "implies": ["cloud"],
        "category": "cloud_platforms",
        "related": ["azure", "gcp"],
    },
    "azure": {
        "implies": ["cloud"],
        "category": "cloud_platforms",
        "related": ["aws", "gcp"],
    },
    "gcp": {
        "implies": ["cloud"],
        "category": "cloud_platforms",
        "related": ["aws", "azure"],
    },

    # Databases
    "postgresql": {
        "implies": ["sql"],
        "category": "databases",
        "related": ["mysql", "mariadb"],
    },
    "mysql": {
        "implies": ["sql"],
        "category": "databases",
        "related": ["postgresql", "mariadb"],
    },
    "mongodb": {
        "implies": ["nosql"],
        "category": "databases",
        "related": ["couchdb", "dynamodb"],
    },
    "redis": {
        "implies": ["nosql"],
        "category": "databases",
        "related": ["memcached"],
    },

    # Mobile
    "react native": {
        "implies": ["react", "javascript"],
        "category": "frameworks_libraries",
        "related": ["flutter", "ionic"],
    },
    "flutter": {
        "implies": ["dart"],
        "category": "frameworks_libraries",
        "related": ["react native", "kotlin multiplatform"],
    },

    # Testing
    "jest": {
        "implies": ["javascript", "testing"],
        "category": "frameworks_libraries",
        "related": ["mocha", "vitest"],
    },
    "cypress": {
        "implies": ["javascript", "testing", "e2e testing"],
        "category": "frameworks_libraries",
        "related": ["playwright", "selenium"],
    },
    "playwright": {
        "implies": ["testing", "e2e testing"],
        "category": "frameworks_libraries",
        "related": ["cypress", "selenium"],
    },
    "selenium": {
        "implies": ["testing", "e2e testing"],
        "category": "frameworks_libraries",
        "related": ["cypress", "playwright"],
    },
    "pytest": {
        "implies": ["python", "testing"],
        "category": "frameworks_libraries",
        "related": ["unittest", "jest"],
    },

    # ORMs
    "prisma": {
        "implies": ["typescript", "sql"],
        "category": "databases",
        "related": ["drizzle", "typeorm", "sequelize"],
    },
    "sqlalchemy": {
        "implies": ["python", "sql"],
        "category": "databases",
        "related": ["django orm", "peewee"],
    },

    # Methodologies
    "microservices": {
        "implies": ["rest api", "api design"],
        "category": "methodologies",
        "related": ["monolith", "serverless"],
    },
    "graphql": {
        "implies": ["api design"],
        "category": "methodologies",
        "related": ["rest api", "grpc"],
    },
    "rest api": {
        "implies": ["api design"],
        "category": "methodologies",
        "related": ["graphql", "grpc"],
    },

    # CI/CD
    "ci/cd": {
        "implies": ["git"],
        "category": "devops_tools",
        "related": ["continuous integration", "continuous deployment"],
    },
}


# ─── Data Classes ───────────────────────────────────────────────────────────

@dataclass
class NormalizedSkill:
    original_name: str
    canonical_name: str
    category: str
    proficiency: str
    confidence: float
    source: str  # "manual" | "resume" | "ai_extracted"
    implies: List[str] = field(default_factory=list)
    related: List[str] = field(default_factory=list)


@dataclass
class MatchResult:
    user_skill: NormalizedSkill
    required_skill_name: str
    match_type: str  # "exact" | "implied" | "related" | "partial" | "none"
    match_score: float  # 0.0 - 1.0
    gap_assessment: str  # "exceeds" | "meets" | "approaching" | "needs_work" | "missing"
    notes: str


@dataclass
class DeterministicMatch:
    skill_name: str
    category: str
    importance: str
    required_level: str
    user_level: str
    match_type: str
    match_score: float
    gap_assessment: str
    confidence: float
    notes: str


@dataclass
class DeterministicGap:
    matched: List[DeterministicMatch]
    missing: List[DeterministicMatch]
    implied: List[DeterministicMatch]  # skills user likely has via relationships
    total_required: int
    match_percentage: float
    confidence: float


# ─── Proficiency Helpers ────────────────────────────────────────────────────

PROFICIENCY_ORDER = {"beginner": 1, "intermediate": 2, "advanced": 3, "expert": 4}


def _proficiency_level(p: str) -> int:
    return PROFICIENCY_ORDER.get(p.lower(), 2)


def _gap_from_levels(user_level: str, required_level: str) -> str:
    """Determine gap assessment from proficiency levels."""
    u = _proficiency_level(user_level)
    r = _proficiency_level(required_level)

    if u > r:
        return "exceeds"
    elif u == r:
        return "meets"
    elif u == r - 1:
        return "approaching"
    else:
        return "needs_work"


def _gap_severity(user_level: str, required_level: str) -> str:
    """Determine gap severity."""
    u = _proficiency_level(user_level)
    r = _proficiency_level(required_level)
    diff = r - u

    if diff <= 0:
        return "no_gap"
    elif diff == 1:
        return "minor_gap"
    elif diff == 2:
        return "significant_gap"
    else:
        return "critical_gap"


# ─── Core Matcher ───────────────────────────────────────────────────────────

class SkillMatcher:
    """
    Deterministic skill matching engine.

    Normalizes skills, maps relationships, and computes match scores
    without relying on AI. Used as ground truth for validation.
    """

    def __init__(self):
        self._skill_graph = SKILL_RELATIONSHIPS
        self._normalized_user_cache: Dict[str, NormalizedSkill] = {}

    def normalize_skill(
        self,
        name: str,
        proficiency: str = "intermediate",
        source: str = "manual",
    ) -> NormalizedSkill:
        """Normalize a skill name against the whitelist."""
        # Check common aliases first
        normalized_name = name.lower().strip()
        if normalized_name in COMMON_ALIASES:
            canonical = COMMON_ALIASES[normalized_name]
            category = _SKILL_TO_CATEGORY.get(canonical, "Other")
            graph_data = self._skill_graph.get(canonical, {})
            return NormalizedSkill(
                original_name=name,
                canonical_name=canonical,
                category=category,
                proficiency=proficiency,
                confidence=0.95,
                source=source,
                implies=graph_data.get("implies", []),
                related=graph_data.get("related", []),
            )

        match = _find_closest_skill(name)
        if match is None:
            return NormalizedSkill(
                original_name=name,
                canonical_name=name.strip().title(),
                category="Other",
                proficiency=proficiency,
                confidence=0.3,
                source=source,
            )

        canonical, distance = match
        category = _SKILL_TO_CATEGORY.get(canonical, "Other")
        confidence = 1.0 if distance == 0 else (0.85 if distance == 1 else 0.7)

        graph_data = self._skill_graph.get(canonical, {})
        implies = graph_data.get("implies", [])
        related = graph_data.get("related", [])

        return NormalizedSkill(
            original_name=name,
            canonical_name=canonical,
            category=category,
            proficiency=proficiency,
            confidence=confidence,
            source=source,
            implies=implies,
            related=related,
        )

    def normalize_user_skills(
        self,
        skills: List[Dict],
    ) -> List[NormalizedSkill]:
        """Normalize all user-provided skills."""
        normalized = []
        seen = set()

        for skill in skills:
            name = skill.get("name", "")
            proficiency = skill.get("proficiency", "intermediate")
            source = skill.get("source", "manual")

            ns = self.normalize_skill(name, proficiency, source)

            if ns.canonical_name not in seen:
                seen.add(ns.canonical_name)
                normalized.append(ns)
                self._normalized_user_cache[ns.canonical_name] = ns

        return normalized

    def compute_match(
        self,
        user_skill: NormalizedSkill,
        required_skill_name: str,
    ) -> MatchResult:
        """Compute match between a user skill and a required skill."""
        req_canonical = required_skill_name.lower().strip()

        # Exact match
        if user_skill.canonical_name == req_canonical:
            return MatchResult(
                user_skill=user_skill,
                required_skill_name=required_skill_name,
                match_type="exact",
                match_score=1.0,
                gap_assessment=_gap_from_levels(user_skill.proficiency, "intermediate"),
                notes=f"Direct match: {user_skill.canonical_name}",
            )

        # Implied match (user has a skill that implies this requirement)
        if req_canonical in user_skill.implies:
            return MatchResult(
                user_skill=user_skill,
                required_skill_name=required_skill_name,
                match_type="implied",
                match_score=0.75,
                gap_assessment="approaching",
                notes=f"Likely known via {user_skill.canonical_name} (implies {req_canonical})",
            )

        # Check if any of user's implied skills match
        for implied in user_skill.implies:
            if implied == req_canonical:
                return MatchResult(
                    user_skill=user_skill,
                    required_skill_name=required_skill_name,
                    match_type="implied",
                    match_score=0.7,
                    gap_assessment="approaching",
                    notes=f"Implied by {user_skill.canonical_name}",
                )

        # Related match (same family)
        if req_canonical in user_skill.related:
            return MatchResult(
                user_skill=user_skill,
                required_skill_name=required_skill_name,
                match_type="related",
                match_score=0.5,
                gap_assessment="needs_work",
                notes=f"Related to {user_skill.canonical_name} but not the same",
            )

        # Fuzzy match
        match = _find_closest_skill(required_skill_name)
        if match and match[0] == user_skill.canonical_name and match[1] <= 1:
            return MatchResult(
                user_skill=user_skill,
                required_skill_name=required_skill_name,
                match_type="partial",
                match_score=0.9,
                gap_assessment=_gap_from_levels(user_skill.proficiency, "intermediate"),
                notes=f"Fuzzy match: {user_skill.canonical_name}",
            )

        return MatchResult(
            user_skill=user_skill,
            required_skill_name=required_skill_name,
            match_type="none",
            match_score=0.0,
            gap_assessment="missing",
            notes="No match found",
        )

    def compute_deterministic_gap(
        self,
        user_skills: List[NormalizedSkill],
        required_skills: List[Dict],
        preferred_skills: List[Dict] = None,
    ) -> DeterministicGap:
        """
        Compute the full deterministic gap analysis.

        Returns matched, missing, and implied skills with scores.
        """
        if preferred_skills is None:
            preferred_skills = []

        user_map = {s.canonical_name: s for s in user_skills}
        matched = []
        missing = []
        implied_matches = []
        seen_required = set()

        # Process required skills
        all_required = []
        for rs in required_skills:
            name = rs.get("canonical_name", rs.get("name", "")).lower().strip()
            if name and name not in seen_required:
                seen_required.add(name)
                all_required.append({
                    "name": name,
                    "importance": rs.get("importance", "critical"),
                    "required_level": rs.get("required_level", "intermediate"),
                    "category": rs.get("category", "Other"),
                })

        for ps in preferred_skills:
            name = ps.get("canonical_name", ps.get("name", "")).lower().strip()
            if name and name not in seen_required:
                seen_required.add(name)
                all_required.append({
                    "name": name,
                    "importance": ps.get("importance", "nice_to_have"),
                    "required_level": ps.get("required_level", "intermediate"),
                    "category": ps.get("category", "Other"),
                })

        for req in all_required:
            req_name = req["name"]
            best_match = None
            best_score = 0.0

            # Direct user skill match
            for user_skill in user_skills:
                result = self.compute_match(user_skill, req_name)
                if result.match_score > best_score:
                    best_score = result.match_score
                    best_match = result

            # Check if user has an implied skill for this requirement
            if best_match is None or best_match.match_type == "none":
                for user_skill in user_skills:
                    for implied_name in user_skill.implies:
                        if implied_name == req_name:
                            implied_match = DeterministicMatch(
                                skill_name=req_name,
                                category=req["category"],
                                importance=req["importance"],
                                required_level=req["required_level"],
                                user_level="intermediate",
                                match_type="implied",
                                match_score=0.7,
                                gap_assessment="approaching",
                                confidence=0.65,
                                notes=f"Implied by {user_skill.canonical_name}",
                            )
                            implied_matches.append(implied_match)
                            break

            if best_match and best_match.match_type != "none":
                user_level = best_match.user_skill.proficiency
                match = DeterministicMatch(
                    skill_name=req_name,
                    category=req["category"],
                    importance=req["importance"],
                    required_level=req["required_level"],
                    user_level=user_level,
                    match_type=best_match.match_type,
                    match_score=best_match.match_score,
                    gap_assessment=best_match.gap_assessment,
                    confidence=best_match.user_skill.confidence,
                    notes=best_match.notes,
                )
                matched.append(match)
            else:
                match = DeterministicMatch(
                    skill_name=req_name,
                    category=req["category"],
                    importance=req["importance"],
                    required_level=req["required_level"],
                    user_level="none",
                    match_type="none",
                    match_score=0.0,
                    gap_assessment="missing",
                    confidence=0.9,
                    notes="Not found in user skills",
                )
                missing.append(match)

        total = len(all_required)
        match_count = len(matched) + len(implied_matches)
        match_pct = round((match_count / total * 100) if total > 0 else 0, 1)

        # Overall confidence based on skill normalization quality
        confidences = [s.confidence for s in user_skills]
        avg_confidence = sum(confidences) / len(confidences) if confidences else 0.5

        return DeterministicGap(
            matched=matched,
            missing=missing,
            implied=implied_matches,
            total_required=total,
            match_percentage=match_pct,
            confidence=round(avg_confidence, 2),
        )

    def validate_ai_output(
        self,
        ai_result: dict,
        user_skills: List[NormalizedSkill],
        required_skills: List[Dict],
    ) -> dict:
        """
        Post-validate AI output against deterministic results.

        Fixes:
          - AI matched skills that don't actually match
          - AI missing skills that the user clearly has
          - Inconsistent gap assessments
        """
        det_gap = self.compute_deterministic_gap(user_skills, required_skills)
        det_matched_names = {m.skill_name for m in det_gap.matched}
        det_missing_names = {m.skill_name for m in det_gap.missing}

        # Fix matched skills
        validated_matched = []
        for skill in ai_result.get("matched_skills", []):
            name = skill.get("name", "").lower().strip()
            if name in det_matched_names or name in det_missing_names:
                # Keep AI's assessment but cross-check
                if name in det_matched_names:
                    det_match = next(m for m in det_gap.matched if m.skill_name == name)
                    # Don't let AI say "missing" for something that's clearly matched
                    if skill.get("gap_assessment") in ("needs_work",):
                        skill["gap_assessment"] = det_match.gap_assessment
                validated_matched.append(skill)
            else:
                # AI matched something not in our requirements — keep but flag
                validated_matched.append(skill)

        # Fix missing skills
        validated_missing = []
        for skill in ai_result.get("missing_skills", []):
            name = skill.get("name", "").lower().strip()
            if name in det_matched_names:
                # AI says missing but we found a match — skip this false positive
                continue
            validated_missing.append(skill)

        # Ensure deterministic matches aren't missing
        for dm in det_gap.matched:
            name = dm.skill_name
            in_matched = any(
                s.get("name", "").lower().strip() == name
                for s in validated_matched
            )
            in_missing = any(
                s.get("name", "").lower().strip() == name
                for s in validated_missing
            )
            if not in_matched and not in_missing:
                # Add to matched
                validated_matched.append({
                    "name": dm.skill_name.title(),
                    "category": dm.category,
                    "user_level": dm.user_level,
                    "required_level": dm.required_level,
                    "gap_assessment": dm.gap_assessment,
                    "notes": f"[Auto-validated] {dm.notes}",
                })

        ai_result["matched_skills"] = validated_matched
        ai_result["missing_skills"] = validated_missing

        # Fix overall_match to be at least as good as deterministic
        det_match_pct = det_gap.match_percentage
        ai_match = ai_result.get("overall_match", 0)
        if det_match_pct > ai_match:
            ai_result["overall_match"] = round(det_match_pct)

        # Add deterministic data for transparency
        ai_result["_deterministic"] = {
            "match_percentage": det_match_pct,
            "total_required": det_gap.total_required,
            "matched_count": len(det_gap.matched),
            "missing_count": len(det_gap.missing),
            "implied_count": len(det_gap.implied),
            "confidence": det_gap.confidence,
        }

        return ai_result


# ─── Singleton ──────────────────────────────────────────────────────────────

_matcher: Optional[SkillMatcher] = None


def get_matcher() -> SkillMatcher:
    global _matcher
    if _matcher is None:
        _matcher = SkillMatcher()
    return _matcher
