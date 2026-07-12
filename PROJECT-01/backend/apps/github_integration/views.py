"""
GitHub integration views for ResumeForge.
"""

import logging
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.request import Request
from rest_framework.response import Response
import httpx

from .models import GitHubProfile, GitHubRepository, GitHubProject
from .serializers import (
    GitHubProfileSerializer,
    GitHubRepositorySerializer,
    GitHubProjectSerializer,
    GitHubSyncSerializer,
)

logger = logging.getLogger(__name__)

GITHUB_API_BASE = "https://api.github.com"


class GitHubProfileViewSet(viewsets.ModelViewSet):
    """ViewSet for GitHub profile management."""

    serializer_class = GitHubProfileSerializer

    def get_queryset(self):
        """Get profile for current user."""
        return GitHubProfile.objects.filter(user=self.request.user)

    def get_permissions(self):
        if self.action == "sync":
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated()]

    @action(detail=False, methods=["post"])
    def sync(self, request: Request) -> Response:
        """Sync GitHub profile and repositories."""
        serializer = GitHubSyncSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        access_token = serializer.validated_data["access_token"]
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/vnd.github.v3+json",
        }

        try:
            with httpx.Client(timeout=30.0) as client:
                user_response = client.get(f"{GITHUB_API_BASE}/user", headers=headers)
                user_response.raise_for_status()
                github_user = user_response.json()

                repos_response = client.get(
                    f"{GITHUB_API_BASE}/user/repos",
                    headers=headers,
                    params={"per_page": 100, "sort": "updated"},
                )
                repos_response.raise_for_status()
                repos = repos_response.json()

            profile, created = GitHubProfile.objects.update_or_create(
                user=request.user,
                defaults={
                    "github_id": github_user["id"],
                    "username": github_user["login"],
                    "display_name": github_user.get("name", ""),
                    "bio": github_user.get("bio", ""),
                    "avatar_url": github_user.get("avatar_url", ""),
                    "profile_url": github_user.get("html_url", ""),
                    "blog": github_user.get("blog", ""),
                    "location": github_user.get("location", ""),
                    "public_repos": github_user.get("public_repos", 0),
                    "public_gists": github_user.get("public_gists", 0),
                    "followers": github_user.get("followers", 0),
                    "following": github_user.get("following", 0),
                },
            )

            for repo_data in repos:
                GitHubRepository.objects.update_or_create(
                    repo_id=repo_data["id"],
                    defaults={
                        "profile": profile,
                        "name": repo_data["name"],
                        "full_name": repo_data["full_name"],
                        "description": repo_data.get("description", ""),
                        "url": repo_data.get("html_url", ""),
                        "homepage": repo_data.get("homepage", ""),
                        "language": repo_data.get("language", ""),
                        "stars_count": repo_data.get("stargazers_count", 0),
                        "forks_count": repo_data.get("forks_count", 0),
                        "watchers_count": repo_data.get("watchers_count", 0),
                        "topics": repo_data.get("topics", []),
                        "is_fork": repo_data.get("fork", False),
                        "is_private": repo_data.get("private", False),
                    },
                )

            return Response({
                "message": "GitHub profile synced successfully",
                "profile": GitHubProfileSerializer(profile).data,
            })

        except httpx.HTTPStatusError as e:
            logger.error(f"GitHub API error: {e.response.status_code}")
            return Response(
                {"error": f"GitHub API error: {e.response.status_code}"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except httpx.RequestError as e:
            logger.error(f"GitHub connection error: {e}")
            return Response(
                {"error": "Failed to connect to GitHub"},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

    @action(detail=False, methods=["get"])
    def repositories(self, request: Request) -> Response:
        """Get all repositories for current user's profile."""
        try:
            profile = GitHubProfile.objects.get(user=request.user)
        except GitHubProfile.DoesNotExist:
            return Response(
                {"error": "GitHub profile not synced"},
                status=status.HTTP_404_NOT_FOUND,
            )
        repos = profile.repositories.all()
        serializer = GitHubRepositorySerializer(repos, many=True)
        return Response(serializer.data)


class GitHubProjectViewSet(viewsets.ModelViewSet):
    """ViewSet for GitHub project selection."""

    serializer_class = GitHubProjectSerializer

    def get_queryset(self):
        """Get projects for current user."""
        return GitHubProject.objects.filter(user=self.request.user)

    def perform_create(self, serializer) -> None:
        """Set user on create."""
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    def toggle_featured(self, request: Request, pk: str = None) -> Response:
        """Toggle featured status of a project."""
        project = self.get_object()
        project.is_featured = not project.is_featured
        project.save(update_fields=["is_featured"])
        return Response(GitHubProjectSerializer(project).data)
