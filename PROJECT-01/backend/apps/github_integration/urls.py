"""
GitHub integration URL configuration for ResumeForge.
"""

from django.urls import path, include
from rest_framework.routers import SimpleRouter

from .views import GitHubProfileViewSet, GitHubProjectViewSet

router = SimpleRouter()
router.register(r"profile", GitHubProfileViewSet, basename="github-profile")
router.register(r"projects", GitHubProjectViewSet, basename="github-project")

urlpatterns = [
    path("", include(router.urls)),
]
