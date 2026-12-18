"""
DOCX export views for ResumeForge.
"""

import logging

from django.http import HttpResponse
from rest_framework import status, permissions
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

logger = logging.getLogger(__name__)


class ResumeDocxExportView(APIView):
    """Export a resume as a DOCX file."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request: Request, resume_id: str) -> Response:
        from apps.resumes.models import Resume

        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
        except Resume.DoesNotExist:
            return Response(
                {"error": "Resume not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        template_style = request.query_params.get("style", "professional")
        if template_style not in ("professional", "modern", "creative"):
            template_style = "professional"

        try:
            from .exporters import DOCXExporter

            exporter = DOCXExporter(template_style=template_style)
            docx_buffer = exporter.export_from_model(resume)

            response = HttpResponse(
                docx_buffer.read(),
                content_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
            filename = f"{resume.title or 'resume'}.docx"
            response["Content-Disposition"] = f'attachment; filename="{filename}"'
            response["X-Template-Style"] = template_style
            return response

        except ImportError as e:
            logger.error("Missing dependency for DOCX export: %s", e)
            return Response(
                {"error": "DOCX export requires python-docx package"},
                status=status.HTTP_501_NOT_IMPLEMENTED,
            )
        except Exception as e:
            logger.error("DOCX export failed: %s", e)
            return Response(
                {"error": f"Failed to generate DOCX: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
