"""
AI services for ResumeForge.
Bulletproof orchestrator with fallback chain and graceful degradation.
"""

import json
import time
import asyncio
import logging
from typing import Any

from django.conf import settings

from .providers.ollama import OllamaProvider
from .providers.openai_provider import OpenAIProvider
from .providers.claude_provider import ClaudeProvider
from apps.ai_services.prompt_security import sanitize_for_prompt
from .providers.groq_provider import GroqProvider
from .prompts.resume_analysis import RESUME_ANALYSIS_SYSTEM, RESUME_ANALYSIS_PROMPT
from .prompts.bullet_generation import BULLET_GENERATION_SYSTEM, BULLET_GENERATION_PROMPT
from .prompts.cover_letter import COVER_LETTER_SYSTEM, COVER_LETTER_PROMPT
from .prompts.skill_gap import (
    SKILL_GAP_SYSTEM,
    EXTRACT_SKILLS_PROMPT,
    ANALYZE_GAP_PROMPT,
    ANALYZE_GAP_PROMPT_WITH_JD,
    EXTRACT_FROM_RESUME_PROMPT,
)
from .prompts.summary_generation import SUMMARY_GENERATION_SYSTEM, SUMMARY_GENERATION_PROMPT

logger = logging.getLogger(__name__)


class AIService:
    """Main AI service for ResumeForge with fallback chain."""

    def __init__(self):
        self._provider = None
        self._fallback_providers = []

    def _get_ollama(self):
        """Get Ollama provider as fallback."""
        return OllamaProvider(
            base_url=getattr(settings, "OLLAMA_BASE_URL", "http://localhost:11434"),
            model=getattr(settings, "OLLAMA_MODEL", "llama3"),
        )

    def _get_provider(self):
        """Get the appropriate AI provider based on settings."""
        if self._provider is not None:
            return self._provider

        provider_name = getattr(settings, "AI_PROVIDER", "ollama")

        if provider_name == "groq":
            api_key = getattr(settings, "GROQ_API_KEY", "")
            model = getattr(settings, "GROQ_MODEL", "llama-3.3-70b-versatile")
            if api_key:
                self._provider = GroqProvider(api_key=api_key, model=model)
            else:
                logger.warning("Groq API key not configured, falling back to Ollama")
                self._provider = self._get_ollama()
        elif provider_name == "openai":
            api_key = getattr(settings, "OPENAI_API_KEY", "")
            model = getattr(settings, "OPENAI_MODEL", "gpt-4")
            if api_key:
                self._provider = OpenAIProvider(api_key=api_key, model=model)
            else:
                logger.warning("OpenAI API key not configured, falling back to Ollama")
                self._provider = self._get_ollama()
        elif provider_name == "claude":
            api_key = getattr(settings, "ANTHROPIC_API_KEY", "")
            model = getattr(settings, "ANTHROPIC_MODEL", "claude-3-opus-20240229")
            if api_key:
                self._provider = ClaudeProvider(api_key=api_key, model=model)
            else:
                logger.warning("Anthropic API key not configured, falling back to Ollama")
                self._provider = self._get_ollama()
        else:
            self._provider = self._get_ollama()

        return self._provider

    async def _generate_json_safe(self, prompt: str, system_prompt: str = "", **kwargs: Any) -> dict:
        """Generate JSON with automatic fallback on failure. Never raises."""
        provider = self._get_provider()
        try:
            result = await provider.generate_json(prompt, system_prompt, **kwargs)
            if isinstance(result, dict) and "error" not in result:
                return result
            logger.warning(f"Primary provider returned error: {result}")
        except Exception as e:
            logger.warning(f"Primary provider failed: {e}")

        # Fallback to Ollama if available and primary failed
        try:
            ollama = self._get_ollama()
            if ollama.health_check():
                logger.info("Falling back to Ollama")
                result = await ollama.generate_json(prompt, system_prompt, **kwargs)
                if isinstance(result, dict) and "error" not in result:
                    return result
        except Exception as e:
            logger.warning(f"Ollama fallback also failed: {e}")

        # Final fallback: return degraded response
        logger.error("All AI providers failed, returning degraded response")
        return {
            "error": "AI service temporarily unavailable",
            "overall_score": 0,
            "section_scores": {},
            "strengths": [],
            "weaknesses": ["AI analysis unavailable at this time"],
            "recommendations": [],
        }

    def analyze_resume(self, resume_data: dict, job_description: str = "") -> dict:
        """Analyze a resume and return scores and recommendations."""
        start_time = time.time()

        job_context = ""
        if job_description:
            job_context = f"Target Job Description:\n{job_description}"

        prompt = RESUME_ANALYSIS_PROMPT.format(
            resume_data=json.dumps(resume_data, indent=2),
            job_context=job_context,
        )

        try:
            result = asyncio.run(self._generate_json_safe(prompt, RESUME_ANALYSIS_SYSTEM))
        except RuntimeError:
            # Already inside an event loop — use a thread to avoid conflict
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(asyncio.run, self._generate_json_safe(prompt, RESUME_ANALYSIS_SYSTEM)).result()

        processing_time = int((time.time() - start_time) * 1000)
        result["processing_time_ms"] = processing_time

        return result

    def generate_bullets(self, original_text: str, category: str = "experience") -> dict:
        """Generate enhanced bullet points."""
        prompt = BULLET_GENERATION_PROMPT.format(
            original_text=original_text,
            category=category,
            additional_context="",
        )

        try:
            result = asyncio.run(self._generate_json_safe(prompt, BULLET_GENERATION_SYSTEM))
        except RuntimeError:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(asyncio.run, self._generate_json_safe(prompt, BULLET_GENERATION_SYSTEM)).result()

        # Ensure valid structure even on degraded response
        if "enhanced_text" not in result:
            result["enhanced_text"] = original_text
        if "metrics" not in result:
            result["metrics"] = {}
        if "keywords" not in result:
            result["keywords"] = []
        if "rating" not in result:
            result["rating"] = 5

        return result

    def generate_cover_letter(
        self,
        resume_data: dict,
        job_title: str,
        company_name: str,
        job_description: str = "",
        tone: str = "professional",
    ) -> dict:
        """Generate a cover letter."""
        job_context = ""
        if job_description:
            job_context = f"Job Description:\n{job_description}"

        prompt = COVER_LETTER_PROMPT.format(
            resume_summary=json.dumps(resume_data, indent=2),
            job_title=job_title,
            company_name=company_name,
            job_context=job_context,
            tone=tone,
        )

        try:
            result = asyncio.run(self._generate_json_safe(prompt, COVER_LETTER_SYSTEM))
        except RuntimeError:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(asyncio.run, self._generate_json_safe(prompt, COVER_LETTER_SYSTEM)).result()

        # Normalize the cover letter content key
        if "content" not in result and "cover_letter" in result:
            result["content"] = result["cover_letter"]
        elif "content" not in result:
            result["content"] = "Cover letter generation temporarily unavailable."

        return result

    def generate_summary(
        self,
        personal_info: dict,
        experience: list,
        skills: list,
        hints: str = "",
    ) -> dict:
        """Generate a professional summary for a resume."""
        personal_info_str = json.dumps(personal_info, indent=2) if personal_info else "Not provided"
        experience_str = json.dumps(experience, indent=2) if experience else "Not provided"
        skills_str = ", ".join([s.get("name", s) if isinstance(s, dict) else str(s) for s in skills]) if skills else "Not provided"
        hints_str = hints if hints else "No additional context provided"

        prompt = SUMMARY_GENERATION_PROMPT.format(
            personal_info=personal_info_str,
            experience=experience_str,
            skills=skills_str,
            hints=hints_str,
        )

        try:
            result = asyncio.run(self._generate_json_safe(prompt, SUMMARY_GENERATION_SYSTEM))
        except RuntimeError:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(asyncio.run, self._generate_json_safe(prompt, SUMMARY_GENERATION_SYSTEM)).result()

        # Ensure valid structure
        if "summary" not in result:
            result["summary"] = ""

        return result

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
    ) -> dict:
        """Generate full resume content using AI."""
        skills_str = ", ".join(skills) if skills else "Not provided"

        # Sanitize user-controlled inputs before prompt interpolation
        safe_experience_text = sanitize_for_prompt(experience_text)
        safe_about_me = sanitize_for_prompt(about_me)
        safe_education_text = sanitize_for_prompt(education_text)
        safe_name = sanitize_for_prompt(name, max_length=200)
        safe_target_role = sanitize_for_prompt(target_role, max_length=200)
        safe_industry = sanitize_for_prompt(industry, max_length=200)

        prompt = f"""Generate a complete, professional resume based on the following information:

Name: {safe_name}
Target Role: {safe_target_role}
Industry: {safe_industry}
Years of Experience: {years_experience}
Skills: {skills_str}
Experience: {experience_text or 'Not provided'}
Education: {education_text or 'Not provided'}
About Me: {about_me or 'Not provided'}

Generate a complete resume with the following sections. Return valid JSON only:

{{
    "summary": "A compelling 3-4 sentence professional summary tailored to the target role",
    "experience": [
        {{
            "position": "Job Title",
            "company": "Company Name",
            "location": "City, State",
            "start_date": "MM/YYYY",
            "end_date": "MM/YYYY or null",
            "is_current": false,
            "description": "Brief role description",
            "highlights": [
                "Achievement with quantified impact using strong action verbs",
                "Another achievement with metrics and results"
            ]
        }}
    ],
    "education": [
        {{
            "institution": "University Name",
            "degree": "Degree Type",
            "field_of_study": "Field",
            "start_date": "MM/YYYY",
            "end_date": "MM/YYYY",
            "gpa": ""
        }}
    ],
    "skills": [
        {{"name": "Skill Name", "category": "Programming Languages", "proficiency": "advanced"}}
    ],
    "projects": [
        {{
            "name": "Project Name",
            "description": "Brief project description",
            "url": "",
            "github_url": "",
            "technologies": ["Tech1", "Tech2"],
            "highlights": ["Key achievement or feature"]
        }}
    ]
}}

Requirements:
1. Summary must be compelling, keyword-rich, and tailored to {target_role}
2. Experience highlights must use strong action verbs and include quantified achievements where possible
3. Skills should be categorized properly (Programming Languages, Frameworks, Tools, Databases, etc.)
4. Include 2-3 relevant projects if the role is technical
5. All content should be ATS-optimized with relevant industry keywords
6. Use professional language and avoid clichés"""

        system = """You are an expert resume writer and career coach. Create professional, ATS-optimized resume content.
Always respond with valid JSON only. No markdown, no explanations."""

        try:
            result = asyncio.run(self._generate_json_safe(prompt, system))
        except RuntimeError:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(asyncio.run, self._generate_json_safe(prompt, system)).result()

        # Ensure valid structure
        if "summary" not in result:
            result["summary"] = ""
        if "experience" not in result:
            result["experience"] = []
        if "education" not in result:
            result["education"] = []
        if "skills" not in result:
            result["skills"] = []
        if "projects" not in result:
            result["projects"] = []

        return result

    def generate_questions(
        self,
        job_title: str,
        company: str = "",
        job_description: str = "",
        question_count: int = 5,
        question_types: list = None,
    ) -> dict:
        """Generate interview questions."""
        if question_types is None:
            question_types = ["behavioral", "technical"]

        system = (
            "You are an expert interview coach. Generate realistic interview questions. "
            "You MUST respond with valid JSON only. No markdown, no explanations."
        )
        prompt = f"""Generate {question_count} interview questions for:
Job Title: {job_title}
Company: {company}
Job Description: {job_description or 'Not provided'}
Question Types: {', '.join(question_types)}

Return JSON:
{{
  "questions": [
    {{
      "question_type": "behavioral",
      "question_text": "...",
      "expected_points": ["...", "..."]
    }}
  ]
}}"""

        try:
            result = asyncio.run(self._generate_json_safe(prompt, system))
        except RuntimeError:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(asyncio.run, self._generate_json_safe(prompt, system)).result()

        # Ensure valid structure
        if "questions" not in result:
            result["questions"] = []

        return result

    def extract_skills(self, content: str, source_type: str, target_role: str = "") -> dict:
        """AI-powered skill extraction from resume text or job description."""
        start_time = time.time()

        role_context = ""
        if target_role:
            role_context = f"Target Role Context: {target_role}\nFocus extraction on skills relevant to this role."

        if source_type == "resume":
            prompt = EXTRACT_FROM_RESUME_PROMPT.format(
                resume_data=content,
                job_context=role_context,
            )
        else:
            prompt = EXTRACT_SKILLS_PROMPT.format(
                source_type="job description" if source_type == "job_description" else source_type,
                content=content,
                role_context=role_context,
            )

        try:
            result = asyncio.run(self._generate_json_safe(prompt, SKILL_GAP_SYSTEM))
        except RuntimeError:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(
                    asyncio.run, self._generate_json_safe(prompt, SKILL_GAP_SYSTEM)
                ).result()

        processing_time = int((time.time() - start_time) * 1000)
        result["processing_time_ms"] = processing_time

        return result

    def analyze_skill_gap(
        self,
        target_role: str = "",
        job_description: str = "",
        current_skills: list = None,
        resume_data: dict = None,
    ) -> dict:
        """
        Hybrid AI-powered skill gap analysis.

        Pipeline:
        1. Parse JD if provided (deterministic)
        2. Normalize user skills (deterministic)
        3. Run deterministic matching
        4. Build enhanced prompt with pre-processed data
        5. AI analysis
        6. Post-validate AI output against deterministic results
        """
        start_time = time.time()

        if current_skills is None:
            current_skills = []
        if resume_data is None:
            resume_data = {}

        # ── Phase 1: Parse JD if provided ──
        parsed_jd = None
        parsed_jd_dict = None
        if job_description:
            try:
                from apps.skill_gap.jd_parser import parse_job_description, parse_jd_to_dict
                parsed_jd = parse_job_description(job_description)
                parsed_jd_dict = parse_jd_to_dict(job_description)
            except Exception as e:
                logger.warning(f"JD parsing failed, falling back to raw text: {e}")

        # ── Phase 2: Normalize user skills ──
        normalized_user_skills = []
        skill_matcher = None
        try:
            from apps.skill_gap.skill_matcher import get_matcher
            skill_matcher = get_matcher()
            normalized_user_skills = skill_matcher.normalize_user_skills(current_skills)
        except Exception as e:
            logger.warning(f"Skill normalization failed: {e}")

        # ── Phase 3: Deterministic matching ──
        deterministic_context = ""
        deterministic_gap = None
        if skill_matcher and parsed_jd:
            try:
                all_required = []
                for s in parsed_jd.required_skills:
                    all_required.append({
                        "name": s.canonical_name,
                        "importance": s.importance,
                        "required_level": "intermediate",
                        "category": s.category,
                    })
                for s in parsed_jd.preferred_skills:
                    all_required.append({
                        "name": s.canonical_name,
                        "importance": s.importance,
                        "required_level": "intermediate",
                        "category": s.category,
                    })

                deterministic_gap = skill_matcher.compute_deterministic_gap(
                    normalized_user_skills, all_required
                )

                det_lines = []
                det_lines.append(f"DETERMINISTIC MATCHING RESULTS ({deterministic_gap.match_percentage}% match):")
                det_lines.append(f"Total required: {deterministic_gap.total_required}")
                det_lines.append(f"Matched: {len(deterministic_gap.matched)}")
                det_lines.append(f"Missing: {len(deterministic_gap.missing)}")
                det_lines.append(f"Implied (via skill relationships): {len(deterministic_gap.implied)}")

                if deterministic_gap.matched:
                    det_lines.append("\nMATCHED SKILLS:")
                    for m in deterministic_gap.matched:
                        det_lines.append(f"  - {m.skill_name}: {m.match_type} match ({m.user_level} vs {m.required_level}) [{m.notes}]")

                if deterministic_gap.missing:
                    det_lines.append("\nMISSING SKILLS:")
                    for m in deterministic_gap.missing:
                        det_lines.append(f"  - {m.skill_name}: {m.importance} importance, required level: {m.required_level}")

                if deterministic_gap.implied:
                    det_lines.append("\nIMPLIED SKILLS (likely known from other skills):")
                    for m in deterministic_gap.implied:
                        det_lines.append(f"  - {m.skill_name}: implied by related skill [{m.notes}]")

                deterministic_context = "\n".join(det_lines)
            except Exception as e:
                logger.warning(f"Deterministic matching failed: {e}")

        # ── Phase 4: Build enhanced prompt ──
        user_provided = []
        if target_role:
            user_provided.append(f"Target Role: {target_role}")
        if job_description:
            user_provided.append("A job description has been provided and parsed.")
        if current_skills:
            user_provided.append(f"{len(current_skills)} current skills have been provided (normalized).")
        if not user_provided:
            user_provided.append("The user has not provided specific inputs. Perform a general career analysis.")

        current_skills_json = json.dumps(
            [{"name": s.canonical_name, "category": s.category, "proficiency": s.proficiency, "source": s.source}
             for s in normalized_user_skills] if normalized_user_skills else current_skills,
            indent=2
        ) if (normalized_user_skills or current_skills) else "No skills provided"

        if resume_data and not current_skills:
            current_skills_json = f"Resume Data:\n{json.dumps(resume_data, indent=2)}"

        if not target_role:
            if job_description:
                target_role_display = parsed_jd.role_title if parsed_jd and parsed_jd.role_title != "Unknown Role" else "To be inferred from the job description"
            elif current_skills:
                target_role_display = "To be inferred from the candidate's current skills"
            else:
                target_role_display = "General career analysis (no specific role)"
        else:
            target_role_display = target_role

        # Build skill gap instructions
        if current_skills and target_role:
            skill_gap_instructions = (
                "Compare the candidate's current skills against the target role requirements. "
                "Identify matched skills, missing skills, and gaps. Provide the full learning plan, "
                "market intelligence, and career trajectory."
            )
        elif current_skills and not target_role:
            skill_gap_instructions = (
                "The candidate provided their current skills but no target role. "
                "Based on the skills and job description (if provided), infer the most appropriate target role. "
                "Then compare the candidate's skills against that role. "
                "Provide the full learning plan, market intelligence, and career trajectory."
            )
        elif not current_skills and target_role:
            skill_gap_instructions = (
                "The candidate has NOT provided their current skills. "
                "Perform a ROLE-BASED analysis: generate a comprehensive list of ALL skills typically required "
                "for this target role, organized by importance. "
                "Since there are no current skills to compare, set matched_skills to an empty array and "
                "list ALL required skills as missing_skills with current_level set to 'none'. "
                "Provide the full learning plan, market intelligence, and career trajectory. "
                "The executive summary should explain that this is a role-based analysis."
            )
        else:
            skill_gap_instructions = (
                "The candidate provided only a job description. "
                "From the job description, infer the target role, required skills, and experience level. "
                "Generate a comprehensive list of ALL skills typically required for this inferred role. "
                "Since there are no current skills to compare, set matched_skills to an empty array and "
                "list ALL required skills as missing_skills with current_level set to 'none'. "
                "Provide the full learning plan, market intelligence, and career trajectory."
            )

        # Choose prompt based on whether JD was parsed
        if parsed_jd_dict and parsed_jd:
            experience_text = f"{parsed_jd.experience_level.seniority_level}"
            if parsed_jd.experience_level.min_years:
                experience_text += f" ({parsed_jd.experience_level.min_years}"
                if parsed_jd.experience_level.max_years:
                    experience_text += f"-{parsed_jd.experience_level.max_years}"
                experience_text += " years)"

            prompt = ANALYZE_GAP_PROMPT_WITH_JD.format(
                target_role=target_role_display,
                experience_level=experience_text,
                parsed_jd_json=json.dumps(parsed_jd_dict, indent=2),
                current_skills_json=current_skills_json,
                deterministic_context=deterministic_context,
                skill_gap_instructions=skill_gap_instructions,
            )
        else:
            job_description_section = ""
            if job_description:
                job_description_section = f"JOB DESCRIPTION:\n{job_description}\n\nAnalyze the JD to determine the target role, required skills, importance levels, and role expectations."

            prompt = ANALYZE_GAP_PROMPT.format(
                target_role=target_role_display,
                job_description_section=job_description_section,
                current_skills_json=current_skills_json,
                deterministic_context=deterministic_context,
                skill_gap_instructions=skill_gap_instructions,
            )

        # ── Phase 5: AI Analysis ──
        try:
            result = asyncio.run(self._generate_json_safe(prompt, SKILL_GAP_SYSTEM))
        except RuntimeError:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(
                    asyncio.run, self._generate_json_safe(prompt, SKILL_GAP_SYSTEM)
                ).result()

        # ── Phase 6: Post-validate AI output ──
        if skill_matcher and normalized_user_skills:
            try:
                all_required_for_validation = []
                if parsed_jd:
                    for s in parsed_jd.required_skills:
                        all_required_for_validation.append({
                            "name": s.canonical_name,
                            "importance": s.importance,
                            "required_level": "intermediate",
                            "category": s.category,
                    })
                    for s in parsed_jd.preferred_skills:
                        all_required_for_validation.append({
                            "name": s.canonical_name,
                            "importance": s.importance,
                            "required_level": "intermediate",
                            "category": s.category,
                    })
                if all_required_for_validation:
                    result = skill_matcher.validate_ai_output(
                        result, normalized_user_skills, all_required_for_validation
                    )
            except Exception as e:
                logger.warning(f"AI output validation failed: {e}")

        processing_time = int((time.time() - start_time) * 1000)
        result["processing_time_ms"] = processing_time

        # Add parsed JD data to result
        if parsed_jd_dict:
            result["parsed_jd"] = parsed_jd_dict

        # Add confidence score
        if normalized_user_skills:
            confidences = [s.confidence for s in normalized_user_skills]
            result["confidence_score"] = round(sum(confidences) / len(confidences), 2)
        elif parsed_jd_dict:
            result["confidence_score"] = parsed_jd_dict.get("overall_confidence", 0.5)
        else:
            result["confidence_score"] = 0.5

        return result

    def health_check(self) -> dict:
        """Check AI provider health."""
        provider = self._get_provider()
        if isinstance(provider, OllamaProvider):
            return {"provider": "ollama", "healthy": provider.health_check()}
        if isinstance(provider, GroqProvider):
            return {"provider": "groq", "model": provider.model, "healthy": provider.health_check()}
        return {"provider": type(provider).__name__, "healthy": True}
