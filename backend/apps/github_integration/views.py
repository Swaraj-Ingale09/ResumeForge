"""
GitHub integration views for ResumeForge.
"""

import logging
import secrets
from django.http import HttpResponseRedirect
from django.conf import settings
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.request import Request
from rest_framework.response import Response
import httpx

from .models import GitHubProfile, GitHubRepository, GitHubProject
from .serializers import (
    GitHubProfileSerializer,
    GitHubProfileListSerializer,
    GitHubRepositorySerializer,
    GitHubProjectSerializer,
)
from .oauth import get_github_authorize_url, exchange_code_for_token

logger = logging.getLogger(__name__)

GITHUB_API_BASE = "https://api.github.com"
FRONTEND_URL = "http://localhost:3000"


def github_oauth_callback(request):
    """Handle GitHub OAuth callback. Exchanges code for token, passes it to frontend via HTTP-only cookie."""
    code = request.GET.get("code")
    state = request.GET.get("state")
    error = request.GET.get("error")

    logger.info(f"GitHub OAuth callback: code={'yes' if code else 'no'}, error={error}, user={request.user}")

    if error:
        return HttpResponseRedirect(f"{FRONTEND_URL}/github?error={error}")

    if not code:
        return HttpResponseRedirect(f"{FRONTEND_URL}/github?error=no_code")

    # Validate state parameter (mandatory, not conditional)
    expected_state = request.session.get("github_oauth_state")
    if not expected_state or not state:
        return HttpResponseRedirect(f"{FRONTEND_URL}/github?error=missing_state")
    
    if expected_state != state:
        return HttpResponseRedirect(f"{FRONTEND_URL}/github?error=invalid_state")
    
    # Clear state after validation
    if "github_oauth_state" in request.session:
        del request.session["github_oauth_state"]

    access_token = exchange_code_for_token(code)
    if not access_token:
        logger.error("GitHub token exchange returned None")
        return HttpResponseRedirect(f"{FRONTEND_URL}/github?error=token_exchange_failed")

    logger.info(f"GitHub token exchanged successfully, storing in secure cookie")
    
    # Store token in HTTP-only cookie instead of URL
    response = HttpResponseRedirect(f"{FRONTEND_URL}/github?connected=true")
    response.set_cookie(
        "github_token",
        access_token,
        httponly=True,
        secure=not settings.DEBUG,
        samesite="Lax",
        max_age=3600  # 1 hour
    )
    return response


class GitHubProfileViewSet(viewsets.ModelViewSet):
    """ViewSet for GitHub profile management."""

    serializer_class = GitHubProfileSerializer

    def get_queryset(self):
        return GitHubProfile.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.action == "list":
            return GitHubProfileListSerializer
        return GitHubProfileSerializer

    def list(self, request: Request, *args, **kwargs) -> Response:
        """GET /github/profile/ - Return current user's profile (not a list)."""
        try:
            profile = GitHubProfile.objects.get(user=request.user)
            serializer = GitHubProfileSerializer(profile)
            return Response(serializer.data)
        except GitHubProfile.DoesNotExist:
            return Response(
                {"error": "GitHub profile not connected"},
                status=status.HTTP_404_NOT_FOUND,
            )

    @action(detail=False, methods=["get"])
    def authorize(self, request: Request) -> Response:
        """GET /github/profile/authorize/ - Get GitHub OAuth URL."""
        state = secrets.token_urlsafe(32)
        request.session["github_oauth_state"] = state
        request.session.save()
        backend_url = getattr(settings, "BACKEND_URL", "http://localhost:8000")
        redirect_uri = f"{backend_url}/api/v1/github/profile/callback/"
        url = get_github_authorize_url(state, redirect_uri)
        return Response({"url": url})

    @action(detail=False, methods=["get", "post"])
    def callback(self, request: Request) -> Response:
        """Handle GitHub OAuth callback.

        GET: GitHub redirects here after user authorizes (exchanges code server-side, redirects to frontend).
        POST: Manual code exchange from frontend (fallback).
        """
        code = request.query_params.get("code") or (request.data.get("code") if hasattr(request.data, "get") else None)
        received_state = request.query_params.get("state") or (request.data.get("state") if hasattr(request.data, "get") else None)

        if not code:
            return HttpResponseRedirect(f"{FRONTEND_URL}/github?error=no_code")

        # Verify state (mandatory, not conditional)
        expected_state = request.session.get("github_oauth_state")
        if not expected_state or not received_state:
            return HttpResponseRedirect(f"{FRONTEND_URL}/github?error=missing_state")
        
        if expected_state != received_state:
            return HttpResponseRedirect(f"{FRONTEND_URL}/github?error=invalid_state")
        
        # Clear state after validation
        if "github_oauth_state" in request.session:
            del request.session["github_oauth_state"]

        access_token = exchange_code_for_token(code)
        if not access_token:
            return HttpResponseRedirect(f"{FRONTEND_URL}/github?error=token_exchange_failed")

        result = self._sync_profile(request, access_token)

        # For GET (GitHub redirect), redirect to frontend
        if request.method == "GET":
            if result.status_code == 200:
                return HttpResponseRedirect(f"{FRONTEND_URL}/github?connected=true")
            return HttpResponseRedirect(f"{FRONTEND_URL}/github?error=sync_failed")

        # For POST, return JSON
        return result

    @action(detail=False, methods=["post"])
    def sync(self, request: Request) -> Response:
        """POST /github/profile/sync/ - Sync with access token directly."""
        access_token = request.data.get("access_token")
        if not access_token:
            return Response(
                {"error": "access_token required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return self._sync_profile(request, access_token)

    def _sync_profile(self, request: Request, access_token: str) -> Response:
        """Internal: Sync GitHub profile and repos using access token."""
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
                        "pushed_at": repo_data.get("pushed_at"),
                    },
                )

            request.session["github_access_token"] = access_token
            request.session.save()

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
        """GET /github/profile/repositories/ - Get all repositories."""
        try:
            profile = GitHubProfile.objects.get(user=request.user)
        except GitHubProfile.DoesNotExist:
            return Response(
                {"results": [], "count": 0},
            )
        repos = profile.repositories.all()
        serializer = GitHubRepositorySerializer(repos, many=True)
        return Response({"results": serializer.data, "count": len(serializer.data)})

    @action(detail=False, methods=["delete"])
    def disconnect(self, request: Request) -> Response:
        """DELETE /github/profile/disconnect/ - Remove GitHub connection."""
        try:
            profile = GitHubProfile.objects.get(user=request.user)
            profile.delete()
            return Response({"message": "GitHub disconnected"})
        except GitHubProfile.DoesNotExist:
            return Response(
                {"error": "No GitHub connection found"},
                status=status.HTTP_404_NOT_FOUND,
            )

    @action(detail=False, methods=["get"])
    def analyze_repo(self, request: Request) -> Response:
        """GET /github/profile/analyze_repo/?repo=xxx - Analyze a repository."""
        repo_name = request.query_params.get("repo")
        if not repo_name:
            return Response(
                {"error": "repo parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            profile = GitHubProfile.objects.get(user=request.user)
        except GitHubProfile.DoesNotExist:
            return Response(
                {"error": "GitHub profile not connected"},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            repo = profile.repositories.get(name=repo_name)
        except GitHubRepository.DoesNotExist:
            return Response(
                {"error": "Repository not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Fetch languages and recent commits from GitHub API
        access_token = request.session.get("github_access_token")
        analysis = self._analyze_repo(repo, access_token)

        return Response(analysis)

    def _analyze_repo(self, repo: GitHubRepository, access_token: str | None = None) -> dict:
        """Analyze a single repository."""
        headers = {"Accept": "application/vnd.github.v3+json"}
        if access_token:
            headers["Authorization"] = f"Bearer {access_token}"

        languages = {}
        recent_commits = []

        try:
            with httpx.Client(timeout=15.0) as client:
                # Get languages
                lang_response = client.get(
                    f"{GITHUB_API_BASE}/repos/{repo.full_name}/languages",
                    headers=headers,
                )
                if lang_response.status_code == 200:
                    languages = lang_response.json()

                # Get recent commits
                commits_response = client.get(
                    f"{GITHUB_API_BASE}/repos/{repo.full_name}/commits",
                    headers=headers,
                    params={"per_page": 30},
                )
                if commits_response.status_code == 200:
                    recent_commits = commits_response.json()
        except Exception as e:
            logger.warning(f"GitHub API error during analysis: {e}")

        total_bytes = sum(languages.values()) if languages else 1
        lang_breakdown = [
            {
                "name": lang,
                "bytes": bytes_val,
                "percentage": round(bytes_val / total_bytes * 100, 1),
            }
            for lang, bytes_val in sorted(languages.items(), key=lambda x: x[1], reverse=True)
        ]

        # Analyze commit patterns
        commit_dates = {}
        for commit in recent_commits:
            if commit.get("commit", {}).get("author", {}).get("date"):
                date = commit["commit"]["author"]["date"][:10]
                commit_dates[date] = commit_dates.get(date, 0) + 1

        contributions = [
            {"date": d, "count": c}
            for d, c in sorted(commit_dates.items())
        ]

        # Generate tech stack from languages
        tech_stack = [
            {"name": lang, "proficiency": min(95, max(30, round(pct * 1.2)))}
            for lang, pct in [
                (l["name"], l["percentage"]) for l in lang_breakdown[:10]
            ]
        ]

        return {
            "repo_name": repo.name,
            "full_name": repo.full_name,
            "description": repo.description,
            "stars": repo.stars_count,
            "forks": repo.forks_count,
            "language": repo.language,
            "languages": lang_breakdown,
            "tech_stack": tech_stack,
            "contributions": contributions,
            "total_commits_analyzed": len(recent_commits),
            "summary": f"{repo.name} is a {repo.language or 'multi-language'} project with {repo.stars_count} stars and {repo.forks_count} forks.",
        }


class GitHubProjectViewSet(viewsets.ModelViewSet):
    """ViewSet for GitHub project selection."""

    serializer_class = GitHubProjectSerializer

    def get_queryset(self):
        return GitHubProject.objects.filter(user=self.request.user)

    def perform_create(self, serializer) -> None:
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    def toggle_featured(self, request: Request, pk: str = None) -> Response:
        project = self.get_object()
        project.is_featured = not project.is_featured
        project.save(update_fields=["is_featured"])
        return Response(GitHubProjectSerializer(project).data)
