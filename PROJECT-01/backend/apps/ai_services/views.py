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
