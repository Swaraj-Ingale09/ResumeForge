"""
GitHub integration URL configuration for ResumeForge.
"""

from django.urls import path, include
from rest_framework.routers import SimpleRouter

from .views import GitHubProfileViewSet, GitHubProjectViewSet, github_oauth_callback
from .project_views import GitHubProjectSuggestView, GitHubProjectSelectBestView

router = SimpleRouter()
router.register(r"profile", GitHubProfileViewSet, basename="github-profile")
router.register(r"projects", GitHubProjectViewSet, basename="github-project")

urlpatterns = [
    path("callback/", github_oauth_callback, name="github-oauth-callback"),
    path("", include(router.urls)),
    path("suggest-projects/", GitHubProjectSuggestView.as_view(), name="github-suggest-projects"),
    path("select-best/", GitHubProjectSelectBestView.as_view(), name="github-select-best"),
]
