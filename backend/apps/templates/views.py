"""
Resume Template views for ResumeForge.
"""

from rest_framework import generics, status, permissions
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import F

from .models import ResumeTemplate
from .serializers import (
    ResumeTemplateListSerializer,
    ResumeTemplateDetailSerializer,
    TemplateApplySerializer,
)


class TemplateListView(generics.ListAPIView):
    """
    GET: List all active resume templates with optional category filtering.
    """

    serializer_class = ResumeTemplateListSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        qs = ResumeTemplate.objects.filter(is_active=True)
        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")
        is_premium = self.request.query_params.get("is_premium")

        if category:
            qs = qs.filter(category=category)
        if search:
            qs = qs.filter(name__icontains=search)
        if is_premium is not None:
            qs = qs.filter(is_premium=is_premium.lower() in ("true", "1", "yes"))

        return qs


class TemplateDetailView(generics.RetrieveAPIView):
    """
    GET: Retrieve a single template with full preview details.
    """

    serializer_class = ResumeTemplateDetailSerializer
    permission_classes = [permissions.AllowAny]
    queryset = ResumeTemplate.objects.filter(is_active=True)


class TemplateApplyView(APIView):
    """
    POST: Apply a template to a resume. Increments the template usage count.
    """

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request: Request, pk: str = None) -> Response:
        serializer = TemplateApplySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            template = ResumeTemplate.objects.get(pk=pk, is_active=True)
        except ResumeTemplate.DoesNotExist:
            return Response(
                {"detail": "Template not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        resume_id = serializer.validated_data["resume_id"]

        # Import here to avoid circular imports
        from apps.resumes.models import Resume

        try:
            resume = Resume.objects.get(pk=resume_id, user=request.user)
        except Resume.DoesNotExist:
            return Response(
                {"detail": "Resume not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Apply the template
        resume.template_id = str(template.slug)
        resume.save(update_fields=["template_id", "updated_at"])

        # Increment usage count
        ResumeTemplate.objects.filter(pk=template.pk).update(
            usage_count=F("usage_count") + 1
        )

        return Response(
            {
                "detail": f"Template '{template.name}' applied successfully.",
                "resume_id": str(resume.id),
                "template_slug": template.slug,
            },
            status=status.HTTP_200_OK,
        )
