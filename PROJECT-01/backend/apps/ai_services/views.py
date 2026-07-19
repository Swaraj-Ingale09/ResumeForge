"""
DRF ViewSets for AI services API.
"""

from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes, throttle_classes, action
from rest_framework.response import Response
from django.db.models import Count, Sum, Avg, Q
from django.utils import timezone
from datetime import timedelta

from apps.ai_services.models import PromptTemplate, AIUsageLog, AIUsageSummary
from apps.ai_services.services import AIService
from apps.ai_services.usage_limit import check_usage_limit, AIUsageLimitExceeded
from apps.common.throttles import SkillGapThrottle
from apps.ai_services.serializers import (
    PromptTemplateSerializer,
    PromptTemplateListSerializer,
    AIUsageLogSerializer,
    AIUsageLogListSerializer,
    AIUsageSummarySerializer,
    AIUsageStatsSerializer,
)


class PromptTemplateViewSet(viewsets.ModelViewSet):
    """CRUD for prompt templates with versioning."""
    queryset = PromptTemplate.objects.all()
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == "list":
            return PromptTemplateListSerializer
        return PromptTemplateSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)
        active_only = self.request.query_params.get("active")
        if active_only == "true":
            qs = qs.filter(is_active=True)
        return qs

    @action(detail=False, methods=["get"])
    def active(self, request):
        """Get latest active version for each prompt name."""
        from django.db.models import Max
        latest = (
            PromptTemplate.objects.filter(is_active=True)
            .values("name")
            .annotate(latest_version=Max("version"))
        )
        templates = []
        for item in latest:
            tpl = PromptTemplate.objects.get(
                name=item["name"], version=item["latest_version"]
            )
            templates.append(PromptTemplateSerializer(tpl).data)
        return Response(templates)


class AIUsageLogViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only view for AI usage logs."""
    queryset = AIUsageLog.objects.all()
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == "list":
            return AIUsageLogListSerializer
        return AIUsageLogSerializer

    def get_queryset(self):
        qs = super().get_queryset().filter(user=self.request.user)
        provider = self.request.query_params.get("provider")
        if provider:
            qs = qs.filter(provider=provider)
        task_type = self.request.query_params.get("task_type")
        if task_type:
            qs = qs.filter(task_type=task_type)
        status_filter = self.request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        days = self.request.query_params.get("days")
        if days:
            cutoff = timezone.now() - timedelta(days=int(days))
            qs = qs.filter(created_at__gte=cutoff)
        return qs


class AIUsageSummaryViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only view for AI usage summaries."""
    queryset = AIUsageSummary.objects.all()
    serializer_class = AIUsageSummarySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset().filter(user=self.request.user)
        provider = self.request.query_params.get("provider")
        if provider:
            qs = qs.filter(provider=provider)
        return qs

    @action(detail=False, methods=["get"])
    def stats(self, request):
        """Get aggregated usage stats for dashboard."""
        qs = self.get_queryset()
        days = int(request.query_params.get("days", 30))
        cutoff = timezone.now() - timedelta(days=days)
        qs = qs.filter(date__gte=cutoff.date())

        agg = qs.aggregate(
            total_calls=Sum("call_count"),
            total_tokens=Sum("total_tokens"),
            total_cost_usd=Sum("total_cost_usd"),
            avg_latency=Avg("avg_latency_ms"),
        )

        total_calls = agg["total_calls"] or 0
        success_calls = qs.aggregate(s=Sum("success_count"))["s"] or 0

        top_providers = list(
            qs.values("provider")
            .annotate(calls=Sum("call_count"), tokens=Sum("total_tokens"))
            .order_by("-calls")[:5]
        )

        usage_by_task = list(
            qs.values("task_type")
            .annotate(calls=Sum("call_count"), tokens=Sum("total_tokens"))
            .order_by("-calls")[:10]
        )

        data = {
            "total_calls": total_calls,
            "total_tokens": agg["total_tokens"] or 0,
            "total_cost_usd": agg["total_cost_usd"] or 0,
            "success_rate": (success_calls / total_calls * 100) if total_calls > 0 else 0,
            "avg_latency_ms": int(agg["avg_latency"] or 0),
            "top_providers": top_providers,
            "usage_by_task": usage_by_task,
        }

        serializer = AIUsageStatsSerializer(data=data)
        serializer.is_valid()
        return Response(serializer.validated_data)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def generate_summary(request):
    """AI-powered resume summary generation."""
    personal_info = request.data.get("personal_info", {})
    experience = request.data.get("experience", [])
    skills = request.data.get("skills", [])
    hints = request.data.get("hints", "")

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

    ai = AIService()
    result = ai.generate_summary(
        personal_info=personal_info,
        experience=experience,
        skills=skills,
        hints=hints,
    )

    if "error" in result:
        return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    return Response(result, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def generate_resume_content(request):
    """AI-powered full resume content generation."""
    name = request.data.get("name", "")
    target_role = request.data.get("target_role", "")
    industry = request.data.get("industry", "")
    years_experience = request.data.get("years_experience", "")
    skills = request.data.get("skills", [])
    experience_text = request.data.get("experience_text", "")
    education_text = request.data.get("education_text", "")
    about_me = request.data.get("about_me", "")

    if not name or not target_role:
        return Response(
            {"error": "Name and target role are required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

    ai = AIService()
    result = ai.generate_resume_content(
        name=name,
        target_role=target_role,
        industry=industry,
        years_experience=years_experience,
        skills=skills,
        experience_text=experience_text,
        education_text=education_text,
        about_me=about_me,
    )

    if "error" in result:
        return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    return Response(result, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def roast_resume(request):
    """AI-powered resume roast with brutal/savage/funny tone."""
    resume_text = request.data.get("resume_text", "")
    tone = request.data.get("tone", "brutal")

    if not resume_text:
        return Response(
            {"error": "Resume text is required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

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

    result = ai._generate_json_safe(prompt)
    if "error" in result:
        return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    return Response(result, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def battle_resumes(request):
    """AI-powered resume comparison/battle."""
    resume_a_text = request.data.get("resume_a_text", "")
    resume_b_text = request.data.get("resume_b_text", "")

    if not resume_a_text or not resume_b_text:
        return Response(
            {"error": "Both resume texts are required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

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

    result = ai._generate_json_safe(prompt)
    if "error" in result:
        return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    return Response(result, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def generate_roadmap(request):
    """AI-powered career roadmap generation."""
    current_role = request.data.get("current_role", "")
    target_role = request.data.get("target_role", "")
    timeline_months = request.data.get("timeline_months", 12)

    if not current_role or not target_role:
        return Response(
            {"error": "Current role and target role are required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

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

    result = ai._generate_json_safe(prompt)
    if "error" in result:
        return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    return Response(result, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def generate_achievement(request):
    """AI-powered achievement/bullet point generation."""
    description = request.data.get("description", "")
    technologies = request.data.get("technologies", [])
    impact = request.data.get("impact", "")
    project_url = request.data.get("project_url", "")

    if not description:
        return Response(
            {"error": "Description is required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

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

Each bullet should start with a strong action verb, include specific metrics where possible, and follow the STAR format (Situation, Task, Action, Result)."""

    result = ai._generate_json_safe(prompt)
    if "error" in result:
        return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    return Response(result, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def generate_github_bullets(request):
    """AI-powered bullet point generation from GitHub repo data."""
    repo_name = request.data.get("repo_name", "")
    repo_description = request.data.get("repo_description", "")
    language = request.data.get("language", "")
    custom_prompt = request.data.get("custom_prompt", "")

    if not repo_name:
        return Response(
            {"error": "Repository name is required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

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

    result = ai._generate_json_safe(prompt)
    if "error" in result:
        return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    return Response(result, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def tailor_resume(request):
    """
    Context-aware resume tailoring engine.

    Input:
    - resume_data: Full resume JSON
    - job_description: Raw JD text
    - target_role: Target job title
    - target_company: Target company name

    Returns:
    - optimized_resume: Tailored resume JSON
    - keyword_coverage_before/after: ATS keyword scores
    - transformations: Detailed list of changes
    - confidence_score: Overall quality score
    - validation_status: Factual accuracy status
    - ats_score_before/after: ATS compatibility scores
    """
    resume_data = request.data.get("resume_data")
    job_description = request.data.get("job_description", "")
    target_role = request.data.get("target_role", "")
    target_company = request.data.get("target_company", "")

    if not resume_data:
        return Response(
            {"error": "resume_data is required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not job_description:
        return Response(
            {"error": "job_description is required for tailoring"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

    from apps.ai_services.resume_tailoring_service import get_tailoring_service

    service = get_tailoring_service()
    result = service.tailor_resume(
        resume_data=resume_data,
        job_description=job_description,
        target_role=target_role,
        target_company=target_company,
    )

    # Log usage
    try:
        from apps.ai_services.usage_limit import log_ai_usage
        log_ai_usage(
            user=request.user,
            feature="resume_tailoring",
            tokens=0,
            provider="hybrid",
            model="tailoring-v1",
            task_type="resume_optimization",
            status="success" if result.get("validation_status") != "failed" else "error",
            latency_ms=result.get("processing_time_ms", 0),
        )
    except Exception as e:
        logger.warning(f"Failed to log AI usage: {e}")

    return Response(result, status=status.HTTP_200_OK)
