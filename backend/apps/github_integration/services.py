"""
GitHub → Resume project generation service.
"""
import json
import logging
import asyncio
from typing import Any

from apps.ai_services.providers.groq_provider import GroqProvider
from apps.ai_services.providers.openai_provider import OpenAIProvider
from apps.ai_services.providers.ollama import OllamaProvider
from apps.github_integration.models import GitHubProfile, GitHubRepository

logger = logging.getLogger(__name__)


def get_ai_provider():
    """Get the configured AI provider."""
    from django.conf import settings
    provider_name = getattr(settings, "AI_PROVIDER", "groq")
    
    if provider_name == "groq" and settings.GROQ_API_KEY:
        return GroqProvider(api_key=settings.GROQ_API_KEY, model=settings.GROQ_MODEL)
    elif provider_name == "openai" and settings.OPENAI_API_KEY:
        return OpenAIProvider(api_key=settings.OPENAI_API_KEY, model=settings.OPENAI_MODEL)
    else:
        return OllamaProvider(base_url=settings.OLLAMA_BASE_URL, model=settings.OLLAMA_MODEL)


def _build_repos_summary(repos: list[GitHubRepository]) -> str:
    """Build a text summary of repos for the AI prompt."""
    lines = []
    for repo in repos[:30]:  # Limit to top 30
        line = f"- {repo.name}: {repo.description or 'No description'}"
        if repo.language:
            line += f" | Language: {repo.language}"
        if repo.stars_count > 0:
            line += f" | Stars: {repo.stars_count}"
        if repo.topics:
            line += f" | Topics: {', '.join(repo.topics[:5])}"
        lines.append(line)
    return "\n".join(lines)


def _build_resume_context(resume_data: dict) -> str:
    """Extract relevant context from resume data."""
    parts = []
    
    personal = resume_data.get("personal_info", {})
    if personal.get("professional_title"):
        parts.append(f"Target role: {personal['professional_title']}")
    
    skills = resume_data.get("skills", [])
    if skills:
        if isinstance(skills[0], dict):
            skill_names = [s.get("name", "") for s in skills]
        else:
            skill_names = skills
        parts.append(f"Key skills: {', '.join(skill_names[:15])}")
    
    experience = resume_data.get("experience", [])
    if experience:
        roles = [f"{e.get('role', '')} at {e.get('company', '')}" for e in experience[:3]]
        parts.append(f"Recent experience: {'; '.join(roles)}")
    
    summary = resume_data.get("summary", "")
    if summary:
        parts.append(f"Summary: {summary[:200]}")
    
    return "\n".join(parts) if parts else "General software engineer"


GENERATE_PROJECTS_PROMPT = """You are an expert resume writer. Given a list of GitHub repositories and the candidate's resume context, select the BEST 3-5 projects that would be most impressive for their target role.

For each selected project, generate a professional resume entry.

RESUME CONTEXT:
{resume_context}

AVAILABLE GITHUB REPOSITORIES:
{repos_summary}

Return a JSON array of project objects. Each project must have:
- "name": The project display name (can be enhanced from repo name)
- "description": A one-line professional description (20-30 words)
- "github_url": The repo URL
- "technologies": Array of relevant tech stack items (3-6 items)
- "highlights": Array of 2-3 achievement-focused bullet points (use metrics where possible)
- "relevance_score": A number 0-100 indicating how relevant this project is to the target role
- "reason": Brief explanation of why this project was selected

RULES:
1. Pick projects that demonstrate skills relevant to the target role
2. Prioritize repos with more stars, recent activity, and non-trivial descriptions
3. Generate bullet points that quantify impact (users, performance, scale)
4. If no repos match well, still pick the best available ones
5. Return ONLY valid JSON, no markdown fences"""


def generate_projects_from_github(user, resume_data: dict[str, Any]) -> dict[str, Any]:
    """Synchronous entry point: generate resume projects from GitHub repos."""
    try:
        return asyncio.get_event_loop().run_until_complete(
            _async_generate_projects(user, resume_data)
        )
    except RuntimeError:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        try:
            return loop.run_until_complete(_async_generate_projects(user, resume_data))
        finally:
            loop.close()


async def _async_generate_projects(user, resume_data: dict[str, Any]) -> dict[str, Any]:
    """Async: generate resume projects from GitHub repos."""
    try:
        profile = GitHubProfile.objects.get(user=user)
    except GitHubProfile.DoesNotExist:
        return {"error": "GitHub profile not connected", "projects": []}

    repos = list(profile.repositories.all()[:30])
    if not repos:
        return {"error": "No repositories found", "projects": []}

    provider = get_ai_provider()
    repos_summary = _build_repos_summary(repos)
    resume_context = _build_resume_context(resume_data)

    prompt = GENERATE_PROJECTS_PROMPT.format(
        resume_context=resume_context,
        repos_summary=repos_summary,
    )

    try:
        result = await provider.generate_json(
            prompt=prompt,
            system_prompt="You are a resume optimization expert. Return only valid JSON.",
            temperature=0.4,
            max_tokens=2000,
        )

        if "error" in result:
            logger.warning(f"AI generation returned error: {result}")
            return {"projects": _fallback_projects(repos), "ai_powered": False}

        projects = result if isinstance(result, list) else result.get("projects", [])
        
        # Validate and clean
        clean_projects = []
        for p in projects:
            if not p.get("name"):
                continue
            clean_projects.append({
                "name": p["name"],
                "description": p.get("description", ""),
                "url": p.get("github_url", ""),
                "github_url": p.get("github_url", ""),
                "technologies": p.get("technologies", [])[:6],
                "highlights": p.get("highlights", [])[:3],
                "relevance_score": p.get("relevance_score", 50),
                "reason": p.get("reason", ""),
            })

        # Sort by relevance
        clean_projects.sort(key=lambda x: x.get("relevance_score", 0), reverse=True)

        return {"projects": clean_projects[:5], "ai_powered": True}

    except Exception as e:
        logger.error(f"AI project generation failed: {e}")
        return {"projects": _fallback_projects(repos), "ai_powered": False}


def _fallback_projects(repos: list[GitHubRepository]) -> list[dict]:
    """Fallback: generate basic project entries without AI."""
    projects = []
    for repo in repos[:5]:
        highlights = []
        if repo.stars_count > 0:
            highlights.append(f"Earned {repo.stars_count} stars on GitHub")
        if repo.forks_count > 0:
            highlights.append(f"Forked {repo.forks_count} times by the community")
        if repo.description:
            highlights.append(repo.description)

        projects.append({
            "name": repo.name,
            "description": repo.description or f"A {repo.language or 'software'} project",
            "url": repo.url,
            "github_url": repo.url,
            "technologies": [repo.language] if repo.language else [],
            "highlights": highlights[:3] if highlights else ["Open source project"],
            "relevance_score": repo.stars_count * 10 + repo.forks_count * 5,
            "reason": "Based on GitHub popularity",
        })
    return projects


SELECT_BEST_PROMPT = """You are a resume optimization expert. Given a candidate's resume and a list of GitHub projects, select the TOP 3-4 projects that best demonstrate their skills for their target role.

RESUME CONTEXT:
{resume_context}

GITHUB PROJECTS (with relevance scores from AI analysis):
{projects_json}

Return a JSON object with:
- "selected_indices": Array of 0-based indices of the best projects (max 4)
- "reasoning": Brief explanation for each selection

Return ONLY valid JSON."""


async def select_best_projects(user, resume_data: dict[str, Any], projects: list[dict]) -> dict:
    """Use AI to select the best projects for a resume."""
    try:
        provider = get_ai_provider()
        resume_context = _build_resume_context(resume_data)
        projects_json = json.dumps(projects[:10], indent=2)

        prompt = SELECT_BEST_PROMPT.format(
            resume_context=resume_context,
            projects_json=projects_json,
        )

        result = await provider.generate_json(
            prompt=prompt,
            system_prompt="Return only valid JSON.",
            temperature=0.2,
            max_tokens=500,
        )

        if "error" in result or "selected_indices" not in result:
            # Fallback: pick top 3 by relevance
            return {
                "selected_indices": list(range(min(3, len(projects)))),
                "reasoning": "Selected top projects by relevance score",
            }

        return result

    except Exception as e:
        logger.error(f"Best project selection failed: {e}")
        return {
            "selected_indices": list(range(min(3, len(projects)))),
            "reasoning": "Fallback selection by relevance score",
        }
