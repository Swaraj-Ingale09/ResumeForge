"""
Resume views for ResumeForge.
"""

import uuid
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.request import Request
from rest_framework.response import Response
from django.db.models import Prefetch

from .models import Resume, ResumeSection, ResumeVersion
from .serializers import (
    ResumeListSerializer,
    ResumeDetailSerializer,
    ResumeCreateSerializer,
    ResumeUpdateSerializer,
    ResumeSectionSerializer,
    ResumeVersionSerializer,
)


class ResumeViewSet(viewsets.ModelViewSet):
    """ViewSet for Resume CRUD operations."""

    queryset = Resume.objects.select_related("user").prefetch_related(
        Prefetch("sections", queryset=ResumeSection.objects.order_by("order")),
        "versions",
    ).all()
    search_fields = ["title", "target_role", "target_industry"]
    ordering_fields = ["title", "created_at", "updated_at"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "list":
            return ResumeListSerializer
        if self.action == "create":
            return ResumeCreateSerializer
        if self.action in ("update", "partial_update"):
            return ResumeUpdateSerializer
        return ResumeDetailSerializer

    def get_queryset(self):
        """Filter resumes by current user."""
        return Resume.objects.select_related("user").prefetch_related(
            Prefetch("sections", queryset=ResumeSection.objects.order_by("order")),
            "versions",
        ).filter(user=self.request.user)

    def perform_create(self, serializer) -> None:
        """Set user on create."""
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    def create_version(self, request: Request, pk: str = None) -> Response:
        """Create a version snapshot of the resume."""
        resume = self.get_object()
        version_number = resume.versions.count() + 1
        version = ResumeVersion.objects.create(
            resume=resume,
            version_number=version_number,
            snapshot=resume.parsed_data,
            change_notes=request.data.get("change_notes", ""),
        )
        resume.version = version_number
        resume.save(update_fields=["version"])
        return Response(ResumeVersionSerializer(version).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["get"])
    def versions(self, request: Request, pk: str = None) -> Response:
        """Get all versions of a resume."""
        resume = self.get_object()
        versions = resume.versions.all()
        serializer = ResumeVersionSerializer(versions, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["post"], url_path="restore-version")
    def restore_version(self, request: Request, pk: str = None) -> Response:
        """Restore a resume to a specific version."""
        resume = self.get_object()
        version_id = request.data.get("version_id")
        try:
            version = ResumeVersion.objects.get(id=version_id, resume=resume)
        except ResumeVersion.DoesNotExist:
            return Response(
                {"error": "Version not found"},
                status=status.HTTP_404_NOT_FOUND,
            )
        resume.parsed_data = version.snapshot
        resume.version += 1
        resume.save(update_fields=["parsed_data", "version"])
        return Response(ResumeDetailSerializer(resume).data)

    @action(detail=True, methods=["post"])
    def duplicate(self, request: Request, pk: str = None) -> Response:
        """Duplicate a resume."""
        resume = self.get_object()
        new_resume = Resume.objects.create(
            user=request.user,
            title=f"{resume.title} (Copy)",
            raw_text=resume.raw_text,
            parsed_data=resume.parsed_data,
            template_id=resume.template_id,
            target_role=resume.target_role,
            target_industry=resume.target_industry,
        )
        for section in resume.sections.all():
            ResumeSection.objects.create(
                resume=new_resume,
                section_type=section.section_type,
                title=section.title,
                content=section.content,
                order=section.order,
                is_visible=section.is_visible,
            )
        return Response(ResumeDetailSerializer(new_resume).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def share(self, request: Request, pk: str = None) -> Response:
        """Toggle public sharing and return the share URL."""
        resume = self.get_object()
        resume.is_public = not resume.is_public
        if resume.is_public and not resume.public_token:
            resume.public_token = str(uuid.uuid4()).replace("-", "")[:16]
        elif not resume.is_public:
            resume.public_token = None
        resume.save(update_fields=["is_public", "public_token"])
        return Response({
            "is_public": resume.is_public,
            "share_token": resume.public_token,
            "share_url": f"/shared/{resume.public_token}" if resume.public_token else None,
        })

    @action(detail=False, methods=["get"], url_path="public/(?P<token>[^/.]+)", permission_classes=[permissions.AllowAny])
    def public_view(self, request: Request, token: str = None) -> Response:
        """Get a public resume by token (no auth required)."""
        try:
            resume = Resume.objects.get(public_token=token, is_public=True)
        except Resume.DoesNotExist:
            return Response(
                {"error": "Resume not found"},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ResumeDetailSerializer(resume)
        return Response(serializer.data)


class ResumeSectionViewSet(viewsets.ModelViewSet):
    """ViewSet for ResumeSection CRUD operations."""

    serializer_class = ResumeSectionSerializer

    def get_queryset(self):
        """Filter sections by resume."""
        return ResumeSection.objects.filter(resume__user=self.request.user)

    def perform_create(self, serializer) -> None:
        """Set resume on create."""
        resume_id = self.kwargs.get("resume_pk")
        try:
            resume = Resume.objects.get(id=resume_id, user=self.request.user)
        except Resume.DoesNotExist:
            from rest_framework.exceptions import NotFound
            raise NotFound("Resume not found")
        serializer.save(resume=resume)
