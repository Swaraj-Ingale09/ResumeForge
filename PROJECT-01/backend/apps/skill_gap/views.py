"""
Skill gap analysis views for ResumeForge.
"""

import logging
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response

from apps.ai_services.services import AIService
from apps.ai_services.usage_limit import check_usage_limit, AIUsageLimitExceeded
from apps.common.throttles import SkillGapThrottle

from .models import SkillGapAnalysis, SkillGapProgress, SkillTaxonomy
from .serializers import (
    SkillGapAnalysisSerializer,
    SkillGapAnalysisListSerializer,
    SkillGapProgressSerializer,
    SkillTaxonomySerializer,
    ExtractSkillsRequestSerializer,
    AnalyzeGapRequestSerializer,
)

logger = logging.getLogger(__name__)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def extract_skills(request: Request) -> Response:
    """AI-powered skill extraction from resume text or job description."""
    serializer = ExtractSkillsRequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    source_type = serializer.validated_data["source_type"]
    content = serializer.validated_data["content"]
    target_role = serializer.validated_data.get("target_role", "")

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

    ai = AIService()
    result = ai.extract_skills(content, source_type, target_role)

    return Response(result, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@throttle_classes([SkillGapThrottle])
def analyze_gap(request: Request) -> Response:
    """Full AI-powered skill gap analysis."""
    serializer = AnalyzeGapRequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    data = serializer.validated_data

    try:
        check_usage_limit(request.user)
    except AIUsageLimitExceeded as e:
        return Response({"error": str(e)}, status=status.HTTP_429_TOO_MANY_REQUESTS)

    ai = AIService()
    result = ai.analyze_skill_gap(
        target_role=data["target_role"],
        job_description=data.get("job_description", ""),
        current_skills=data.get("current_skills", []),
        resume_data=data.get("resume_data", {}),
    )

    if "error" in result:
        return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    analysis = SkillGapAnalysis.objects.create(
        user=request.user,
        target_role=data["target_role"],
        job_description=data.get("job_description", ""),
        resume_snapshot=data.get("resume_data", {}),
        current_skills=data.get("current_skills", []),
        required_skills=result.get("required_skills", []),
        matched_skills=result.get("matched_skills", []),
        missing_skills=result.get("missing_skills", []),
        nice_to_have_skills=result.get("nice_to_have", []),
        radar_scores=result.get("radar_scores", {}),
        priority_matrix=result.get("priority_matrix", {}),
        career_trajectory=result.get("career_trajectory", {}),
        market_intelligence=result.get("market_intelligence", {}),
        executive_summary=result.get("executive_summary", ""),
        overall_match=result.get("overall_match", 0),
        ai_raw_response=result,
        processing_time_ms=result.get("processing_time_ms", 0),
    )

    response_data = SkillGapAnalysisSerializer(analysis).data
    return Response(response_data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def analysis_history(request: Request) -> Response:
    """Get user's skill gap analysis history."""
    analyses = SkillGapAnalysis.objects.filter(user=request.user)[:20]
    serializer = SkillGapAnalysisListSerializer(analyses, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def analysis_detail(request: Request, analysis_id: str) -> Response:
    """Get a specific analysis by ID."""
    try:
        analysis = SkillGapAnalysis.objects.get(id=analysis_id, user=request.user)
    except SkillGapAnalysis.DoesNotExist:
        return Response({"error": "Analysis not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = SkillGapAnalysisSerializer(analysis)
    return Response(serializer.data)


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def progress_list(request: Request) -> Response:
    """List or create skill progress entries."""
    if request.method == "GET":
        progress = SkillGapProgress.objects.filter(user=request.user)
        skill_name = request.query_params.get("skill")
        if skill_name:
            progress = progress.filter(skill_name__icontains=skill_name)
        status_filter = request.query_params.get("status")
        if status_filter:
            progress = progress.filter(status=status_filter)
        serializer = SkillGapProgressSerializer(progress[:50], many=True)
        return Response(serializer.data)

    serializer = SkillGapProgressSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save(user=request.user)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def progress_update(request: Request, progress_id: str) -> Response:
    """Update a skill progress entry."""
    try:
        progress = SkillGapProgress.objects.get(id=progress_id, user=request.user)
    except SkillGapProgress.DoesNotExist:
        return Response({"error": "Progress entry not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = SkillGapProgressSerializer(progress, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def market_data(request: Request) -> Response:
    """Get market demand data for skills."""
    skills_param = request.query_params.get("skills", "")
    skill_names = [s.strip() for s in skills_param.split(",") if s.strip()]

    taxonomy = SkillTaxonomy.objects.filter(name__in=skill_names)
    data = {
        item.name: {
            "market_demand": item.market_demand,
            "salary_impact": item.avg_salary_impact,
            "trending": item.trending,
            "category": item.category,
        }
        for item in taxonomy
    }

    return Response(data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def skill_suggestions(request: Request) -> Response:
    """Search skills from taxonomy."""
    query = request.query_params.get("q", "")
    if len(query) < 2:
        return Response([])

    skills = SkillTaxonomy.objects.filter(name__icontains=query)[:20]
    serializer = SkillTaxonomySerializer(skills, many=True)
    return Response(serializer.data)
