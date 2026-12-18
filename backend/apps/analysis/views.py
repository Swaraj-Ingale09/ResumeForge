"""
Analysis views for ResumeForge.
"""

import logging
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.request import Request
from rest_framework.response import Response

from .models import ResumeAnalysis, BulletPoint, CoverLetter
from .serializers import (
    ResumeAnalysisSerializer,
    ResumeAnalysisCreateSerializer,
    BulletPointSerializer,
    BulletPointCreateSerializer,
    CoverLetterSerializer,
    CoverLetterCreateSerializer,
    AnalysisRequestSerializer,
)
from apps.ai_services.usage_limit import (
    AIUsageLimitExceeded,
    check_usage_limit,
    log_ai_usage,
)
from apps.common.throttles import (
    ResumeAnalysisThrottle,
    BulletGenerationThrottle,
    CoverLetterThrottle,
)

logger = logging.getLogger(__name__)


class ResumeAnalysisViewSet(viewsets.ModelViewSet):
    """ViewSet for ResumeAnalysis CRUD operations."""

    queryset = ResumeAnalysis.objects.select_related("user", "resume").all()
    throttle_classes = [ResumeAnalysisThrottle]
    search_fields = ["resume__title", "job_description"]
    ordering_fields = ["overall_score", "created_at"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "create":
            return ResumeAnalysisCreateSerializer
        return ResumeAnalysisSerializer

    def get_queryset(self):
        """Filter analyses by current user."""
        return ResumeAnalysis.objects.select_related("user", "resume").filter(
            user=self.request.user
        )

    def perform_create(self, serializer) -> None:
        """Set user on create."""
        serializer.save(user=self.request.user)

    @action(detail=False, methods=["post"])
    def analyze(self, request: Request) -> Response:
        """Trigger resume analysis."""
        serializer = AnalysisRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            check_usage_limit(request.user)
        except AIUsageLimitExceeded as e:
            return Response(
                {
                    "error": str(e),
                    "limit_type": e.limit_type,
                    "current": e.current,
                    "maximum": e.maximum,
                    "resets_at": e.resets_at.isoformat() if e.resets_at else None,
                },
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        from apps.resumes.models import Resume
        try:
            resume = Resume.objects.get(
                id=serializer.validated_data["resume_id"],
                user=request.user,
            )
        except Resume.DoesNotExist:
            return Response(
                {"error": "Resume not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        from apps.ai_services.services import AIService
        ai_service = AIService()
        try:
            analysis_result = ai_service.analyze_resume(
                resume.parsed_data,
                serializer.validated_data.get("job_description", ""),
            )
        except Exception as e:
            logger.error(f"AI analysis failed: {e}")
            analysis_result = {
                "overall_score": 0,
                "section_scores": {},
                "strengths": [],
                "weaknesses": ["AI analysis temporarily unavailable"],
                "recommendations": [],
                "keyword_analysis": {},
                "ats_score": 0,
                "formatting_score": 0,
                "content_score": 0,
                "impact_score": 0,
            }

        log_ai_usage(request.user, "resume_analysis")
        analysis = ResumeAnalysis.objects.create(
            user=request.user,
            resume=resume,
            job_description=serializer.validated_data.get("job_description", ""),
            overall_score=analysis_result.get("overall_score", 0),
            section_scores=analysis_result.get("section_scores", {}),
            strengths=analysis_result.get("strengths", []),
            weaknesses=analysis_result.get("weaknesses", []),
            recommendations=analysis_result.get("recommendations", []),
            keyword_analysis=analysis_result.get("keyword_analysis", {}),
            ats_score=analysis_result.get("ats_score", 0),
            formatting_score=analysis_result.get("formatting_score", 0),
            content_score=analysis_result.get("content_score", 0),
            impact_score=analysis_result.get("impact_score", 0),
            processing_time_ms=analysis_result.get("processing_time_ms", 0),
        )
        return Response(ResumeAnalysisSerializer(analysis).data, status=status.HTTP_201_CREATED)


class BulletPointViewSet(viewsets.ModelViewSet):
    """ViewSet for BulletPoint CRUD operations."""

    queryset = BulletPoint.objects.select_related("user", "resume").all()
    throttle_classes = [BulletGenerationThrottle]
    search_fields = ["original_text", "enhanced_text"]
    ordering_fields = ["created_at", "rating"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "create":
            return BulletPointCreateSerializer
        return BulletPointSerializer

    def get_queryset(self):
        """Filter bullet points by current user."""
        return BulletPoint.objects.select_related("user", "resume").filter(
            user=self.request.user
        )

    def perform_create(self, serializer) -> None:
        """Set user on create."""
        serializer.save(user=self.request.user)

    @action(detail=False, methods=["post"])
    def generate(self, request: Request) -> Response:
        """Generate enhanced bullet points."""
        serializer = BulletPointCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            check_usage_limit(request.user)
        except AIUsageLimitExceeded as e:
            return Response(
                {
                    "error": str(e),
                    "limit_type": e.limit_type,
                    "current": e.current,
                    "maximum": e.maximum,
                    "resets_at": e.resets_at.isoformat() if e.resets_at else None,
                },
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        from apps.resumes.models import Resume
        try:
            resume = Resume.objects.get(
                id=serializer.validated_data["resume"],
                user=request.user,
            )
        except Resume.DoesNotExist:
            return Response(
                {"error": "Resume not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        from apps.ai_services.services import AIService
        ai_service = AIService()
        try:
            result = ai_service.generate_bullets(
                serializer.validated_data["original_text"],
                serializer.validated_data.get("category", "experience"),
            )
        except Exception as e:
            logger.error(f"AI bullet generation failed: {e}")
            result = {
                "enhanced_text": serializer.validated_data["original_text"],
                "metrics": {},
                "keywords": [],
                "rating": 5,
            }

        log_ai_usage(request.user, "bullet_generation")
        bullet = BulletPoint.objects.create(
            user=request.user,
            resume=resume,
            original_text=serializer.validated_data["original_text"],
            enhanced_text=result.get("enhanced_text", serializer.validated_data["original_text"]),
            category=serializer.validated_data.get("category", "experience"),
            metrics=result.get("metrics", {}),
            keywords=result.get("keywords", []),
            rating=result.get("rating", 0),
        )
        return Response(BulletPointSerializer(bullet).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def toggle_used(self, request: Request, pk: str = None) -> Response:
        """Toggle the is_used status of a bullet point."""
        bullet = self.get_object()
        bullet.is_used = not bullet.is_used
        bullet.save(update_fields=["is_used"])
        return Response(BulletPointSerializer(bullet).data)


class CoverLetterViewSet(viewsets.ModelViewSet):
    """ViewSet for CoverLetter CRUD operations."""

    queryset = CoverLetter.objects.select_related("user", "resume").all()
    throttle_classes = [CoverLetterThrottle]
    search_fields = ["job_title", "company_name"]
    ordering_fields = ["created_at"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "create":
            return CoverLetterCreateSerializer
        return CoverLetterSerializer

    def get_queryset(self):
        """Filter cover letters by current user."""
        return CoverLetter.objects.select_related("user", "resume").filter(
            user=self.request.user
        )

    def perform_create(self, serializer) -> None:
        """Set user on create."""
        serializer.save(user=self.request.user)

    @action(detail=False, methods=["post"])
    def generate(self, request: Request) -> Response:
        """Generate a cover letter."""
        serializer = CoverLetterCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            check_usage_limit(request.user)
        except AIUsageLimitExceeded as e:
            return Response(
                {
                    "error": str(e),
                    "limit_type": e.limit_type,
                    "current": e.current,
                    "maximum": e.maximum,
                    "resets_at": e.resets_at.isoformat() if e.resets_at else None,
                },
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        from apps.resumes.models import Resume
        try:
            resume = Resume.objects.get(
                id=serializer.validated_data["resume"],
                user=request.user,
            )
        except Resume.DoesNotExist:
            return Response(
                {"error": "Resume not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        from apps.ai_services.services import AIService
        ai_service = AIService()
        try:
            result = ai_service.generate_cover_letter(
                resume.parsed_data,
                serializer.validated_data["job_title"],
                serializer.validated_data["company_name"],
                serializer.validated_data.get("job_description", ""),
                serializer.validated_data.get("tone", "professional"),
            )
        except Exception as e:
            logger.error(f"AI cover letter generation failed: {e}")
            result = {"content": "Cover letter generation temporarily unavailable."}

        log_ai_usage(request.user, "cover_letter")

        # Fix key mismatch: prompt returns "cover_letter", view may read "content"
        content = result.get("content") or result.get("cover_letter", "")

        cover_letter = CoverLetter.objects.create(
            user=request.user,
            resume=resume,
            job_title=serializer.validated_data["job_title"],
            company_name=serializer.validated_data["company_name"],
            job_description=serializer.validated_data.get("job_description", ""),
            content=content,
            tone=serializer.validated_data.get("tone", "professional"),
        )
        return Response(CoverLetterSerializer(cover_letter).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def toggle_saved(self, request: Request, pk: str = None) -> Response:
        """Toggle the is_saved status of a cover letter."""
        cover_letter = self.get_object()
        cover_letter.is_saved = not cover_letter.is_saved
        cover_letter.save(update_fields=["is_saved"])
        return Response(CoverLetterSerializer(cover_letter).data)
