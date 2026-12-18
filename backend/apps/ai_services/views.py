"""
DRF ViewSets for AI services API.

All heavy AI operations are dispatched to Celery background tasks.
The client polls GET /ai-services/task-status/<task_id>/ for results.
"""

import logging
from celery.result import AsyncResult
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

logger = logging.getLogger(__name__)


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


# ─── Task Status Endpoint ──────────────────────────────────────────────────

@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def task_status(request, task_id):
    """
    Poll a Celery task result.

    Returns:
        task_id, status (PENDING|STARTED|SUCCESS|FAILURE|RETRY), result, traceback
    """
    result = AsyncResult(task_id)

    response = {
        "task_id": task_id,
        "status": result.status,
        "result": None,
        "traceback": None,
    }

    if result.ready():
        if result.successful():
            response["result"] = result.result
        else:
            response["traceback"] = str(result.result)
            response["result"] = {"error": str(result.result)}

    return Response(response)


# ─── Background AI Views ───────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def generate_summary(request):
    """Generate AI summary synchronously."""
    personal_info = request.data.get("personal_info", {})
    experience = request.data.get("experience", [])
    skills = request.data.get("skills", [])
    hints = request.data.get("hints", "")

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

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
        log_ai_usage(request.user, "summary_generation")
        summary_text = result.get("summary", "")
        if not summary_text or "error" in result.get("error", ""):
            # Fallback: build a useful summary from hints/skills directly
            hints_text = hints or ""
            skills_list = ", ".join([s.get("name", s) if isinstance(s, dict) else str(s) for s in skills])
            title = personal_info.get("professional_title", "") or personal_info.get("job_title", "")
            summary_text = f"{title or 'Experienced professional'} with expertise in {skills_list or 'relevant technologies'}. {hints_text} Focused on delivering results through technical excellence, collaboration, and continuous improvement."
        return Response({"summary": summary_text}, status=status.HTTP_200_OK)
    except Exception as exc:
        logger.exception("generate_summary failed for user %s", request.user.id)
        return Response({"error": "Summary generation failed. Try again."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def generate_resume_content(request):
    """Dispatch AI resume content generation to background."""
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

    from apps.ai_services.tasks import generate_resume_content_task
    task = generate_resume_content_task.delay(
        user_id=str(request.user.id),
        name=name, target_role=target_role, industry=industry,
        years_experience=years_experience, skills=skills,
        experience_text=experience_text, education_text=education_text,
        about_me=about_me,
    )

    return Response(
        {"task_id": task.id, "status": "PENDING", "message": "Resume content generation started"},
        status=status.HTTP_202_ACCEPTED,
    )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def roast_resume(request):
    """Dispatch AI resume roast to background."""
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

    from apps.ai_services.tasks import roast_resume_task
    task = roast_resume_task.delay(
        user_id=str(request.user.id),
        resume_text=resume_text,
        tone=tone,
    )

    return Response(
        {"task_id": task.id, "status": "PENDING", "message": "Resume roast started"},
        status=status.HTTP_202_ACCEPTED,
    )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def battle_resumes(request):
    """Dispatch AI resume battle to background."""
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

    from apps.ai_services.tasks import battle_resumes_task
    task = battle_resumes_task.delay(
        user_id=str(request.user.id),
        resume_a_text=resume_a_text,
        resume_b_text=resume_b_text,
    )

    return Response(
        {"task_id": task.id, "status": "PENDING", "message": "Resume battle started"},
        status=status.HTTP_202_ACCEPTED,
    )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def generate_roadmap(request):
    """Dispatch AI career roadmap generation to background."""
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

    from apps.ai_services.tasks import generate_roadmap_task
    task = generate_roadmap_task.delay(
        user_id=str(request.user.id),
        current_role=current_role,
        target_role=target_role,
        timeline_months=timeline_months,
    )

    return Response(
        {"task_id": task.id, "status": "PENDING", "message": "Roadmap generation started"},
        status=status.HTTP_202_ACCEPTED,
    )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def generate_achievement(request):
    """Dispatch AI achievement bullet generation to background."""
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

    from apps.ai_services.tasks import generate_achievement_task
    task = generate_achievement_task.delay(
        user_id=str(request.user.id),
        description=description,
        technologies=technologies,
        impact=impact,
        project_url=project_url,
    )

    return Response(
        {"task_id": task.id, "status": "PENDING", "message": "Achievement generation started"},
        status=status.HTTP_202_ACCEPTED,
    )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def generate_github_bullets(request):
    """Dispatch AI GitHub bullet generation to background."""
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

    from apps.ai_services.tasks import generate_github_bullets_task
    task = generate_github_bullets_task.delay(
        user_id=str(request.user.id),
        repo_name=repo_name,
        repo_description=repo_description,
        language=language,
        custom_prompt=custom_prompt,
    )

    return Response(
        {"task_id": task.id, "status": "PENDING", "message": "GitHub bullets generation started"},
        status=status.HTTP_202_ACCEPTED,
    )


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def tailor_resume(request):
    """Dispatch resume tailoring to background."""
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

    from apps.ai_services.tasks import tailor_resume_task
    task = tailor_resume_task.delay(
        user_id=str(request.user.id),
        resume_data=resume_data,
        job_description=job_description,
        target_role=target_role,
        target_company=target_company,
    )

    return Response(
        {"task_id": task.id, "status": "PENDING", "message": "Resume tailoring started"},
        status=status.HTTP_202_ACCEPTED,
    )


# ─── Inline Rewrite Copilot ────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def ai_rewrite_view(request):
    """POST /api/v1/ai/rewrite/"""
    text = request.data.get("text", "").strip()
    action = request.data.get("action", "improve")

    if not text:
        return Response(
            {"error": "text is required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    from apps.ai_services.prompts.rewrite import REWRITE_PROMPT, REWRITE_INSTRUCTIONS
    instruction = REWRITE_INSTRUCTIONS.get(action, REWRITE_INSTRUCTIONS["improve"])

    prompt = REWRITE_PROMPT.format(text=text, instruction=instruction)

    try:
        from apps.ai_services.services import AIService
        import asyncio

        ai_service = AIService()
        try:
            result = asyncio.run(
                ai_service._generate_json_safe(prompt, "You are an expert resume writer.")
            )
        except RuntimeError:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                result = pool.submit(
                    asyncio.run,
                    ai_service._generate_json_safe(prompt, "You are an expert resume writer.")
                ).result()

        alternatives = result.get("alternatives", [])
        if not alternatives:
            alternatives = [text]

        return Response({"alternatives": alternatives})

    except Exception as e:
        logger.error("AI rewrite failed: %s", e)
        return Response(
            {"error": f"Rewrite failed: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
