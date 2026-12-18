"""
Views for GitHub → Resume project generation.
"""
from rest_framework import status, permissions
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.resumes.models import Resume
from .services import generate_projects_from_github, select_best_projects


class GitHubProjectSuggestView(APIView):
    """
    POST /api/v1/github/suggest-projects/
    Body: { "resume_id": "uuid" }
    
    Analyzes GitHub repos + resume context → returns AI-generated project entries.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request: Request) -> Response:
        resume_id = request.data.get("resume_id")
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

        resume_data = resume.parsed_data or {}
        result = generate_projects_from_github(request.user, resume_data)

        if "error" in result:
            return Response(result, status=status.HTTP_400_BAD_REQUEST)

        return Response(result)


class GitHubProjectSelectBestView(APIView):
    """
    POST /api/v1/github/select-best/
    Body: { "resume_id": "uuid", "projects": [...] }
    
    Given a list of candidate projects, uses AI to pick the best ones.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request: Request) -> Response:
        resume_id = request.data.get("resume_id")
        projects = request.data.get("projects", [])

        if not resume_id or not projects:
            return Response(
                {"error": "resume_id and projects are required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            resume = Resume.objects.get(id=resume_id, user=request.user)
        except Resume.DoesNotExist:
            return Response(
                {"error": "Resume not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        resume_data = resume.parsed_data or {}
        result = select_best_projects(request.user, resume_data, projects)

        return Response(result)
