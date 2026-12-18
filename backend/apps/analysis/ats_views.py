"""
ATS Detection views for ResumeForge.
"""

import logging
from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.request import Request
from rest_framework.response import Response

from .ats_detection import ATSDetector
from apps.common.throttles import ATSDetectionThrottle, ATSCompatibilityThrottle

logger = logging.getLogger(__name__)


class ATSDetectionView(APIView):
    """Detect which ATS a company uses and return compatibility tips.

    POST: { job_description } -> detected ATS + tips
    """

    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [ATSDetectionThrottle]

    def post(self, request: Request) -> Response:
        job_description = request.data.get("job_description", "").strip()
        if not job_description:
            return Response(
                {"error": "job_description is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        detector = ATSDetector()
        try:
            result = detector.detect_ats(job_description)
        except Exception as e:
            logger.error(f"ATS detection failed: {e}")
            return Response(
                {
                    "detected": False,
                    "ats_name": None,
                    "ats_key": None,
                    "confidence": 0,
                    "candidates": [],
                    "tips": ["Unable to detect ATS. Using generic recommendations."],
                },
                status=status.HTTP_200_OK,
            )

        return Response(result, status=status.HTTP_200_OK)


class ATSCompatibilityView(APIView):
    """Full ATS compatibility report for a resume against a job description.

    POST: { resume_text, job_description } -> full compatibility report
    POST: { resume_id, job_description } -> full compatibility report (uses stored resume)
    """

    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [ATSCompatibilityThrottle]

    def post(self, request: Request) -> Response:
        job_description = request.data.get("job_description", "").strip()
        resume_text = request.data.get("resume_text", "").strip()
        resume_id = request.data.get("resume_id")

        # If resume_text is not provided, try to load from resume_id
        if not resume_text and resume_id:
            from apps.resumes.models import Resume
            try:
                resume = Resume.objects.get(id=resume_id, user=request.user)
                resume_text = resume.parsed_data.get("raw_text", "") if isinstance(resume.parsed_data, dict) else ""
            except Resume.DoesNotExist:
                return Response(
                    {"error": "Resume not found"},
                    status=status.HTTP_404_NOT_FOUND,
                )

        if not resume_text:
            return Response(
                {"error": "resume_text or resume_id is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not job_description:
            return Response(
                {"error": "job_description is required for compatibility analysis"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        detector = ATSDetector()
        try:
            ats_info = detector.detect_ats(job_description)
            compatibility = detector.analyze_compatibility(
                resume_text, job_description, ats_info
            )
        except Exception as e:
            logger.error(f"ATS compatibility analysis failed: {e}")
            return Response(
                {
                    "overall_score": 0,
                    "keyword_match": 0,
                    "format_score": 0,
                    "section_score": 0,
                    "found_keywords": [],
                    "missing_keywords": [],
                    "total_keywords": 0,
                    "keyword_density": 0,
                    "suggestions": [],
                    "ats_detected": False,
                    "ats_name": None,
                    "ats_key": None,
                    "ats_specific_tips": [],
                },
                status=status.HTTP_200_OK,
            )

        return Response(compatibility, status=status.HTTP_200_OK)
