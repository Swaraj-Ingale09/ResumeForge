"""
AI resume tailoring views for ResumeForge.
"""

import logging

from rest_framework import status, permissions
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

logger = logging.getLogger(__name__)


class ResumeTailorView(APIView):
    """
    POST: Analyze a job description and return tailored resume suggestions.

    Request body:
        resume_id: UUID of the resume
        job_description: Raw JD text
        target_role: Optional target job title
        target_company: Optional target company name
    """

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request: Request) -> Response:
        from apps.resumes.models import Resume
        from .tailoring import tailor_resume, analyze_job_description

        resume_id = request.data.get("resume_id")
        job_description = request.data.get("job_description", "")

        if not resume_id:
            return Response(
                {"error": "resume_id is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not job_description:
            return Response(
                {"error": "job_description is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
        except Resume.DoesNotExist:
            return Response(
                {"error": "Resume not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        target_role = request.data.get("target_role", "")
        target_company = request.data.get("target_company", "")

        try:
            jd_analysis = analyze_job_description(job_description)
        except Exception as e:
            logger.error("JD analysis failed: %s", e)
            jd_analysis = {"keywords": [], "requirements": [], "preferred": []}

        try:
            result = tailor_resume(
                resume_data=resume.parsed_data,
                job_description=job_description,
                target_role=target_role,
                target_company=target_company,
            )
        except Exception as e:
            logger.error("Resume tailoring failed: %s", e)
            return Response(
                {"error": f"Tailoring failed: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response({
            "resume_id": str(resume.id),
            "job_analysis": jd_analysis,
            "tailoring_result": result,
        }, status=status.HTTP_200_OK)


class ResumeTailorApplyView(APIView):
    """
    POST: Apply tailoring results to a resume.

    Request body:
        resume_id: UUID of the resume
        tailored_data: Tailored resume data from ResumeTailorView
    """

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request: Request) -> Response:
        from apps.resumes.models import Resume
        from .tailoring import apply_tailoring

        resume_id = request.data.get("resume_id")
        tailored_data = request.data.get("tailored_data", {})

        if not resume_id:
            return Response(
                {"error": "resume_id is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
        except Resume.DoesNotExist:
            return Response(
                {"error": "Resume not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            updated_data = apply_tailoring(resume.parsed_data, tailored_data)
            resume.parsed_data = updated_data
            resume.save(update_fields=["parsed_data", "updated_at"])
        except Exception as e:
            logger.error("Failed to apply tailoring: %s", e)
            return Response(
                {"error": f"Failed to apply tailoring: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response({
            "resume_id": str(resume.id),
            "message": "Tailoring applied successfully",
            "parsed_data": resume.parsed_data,
        }, status=status.HTTP_200_OK)
