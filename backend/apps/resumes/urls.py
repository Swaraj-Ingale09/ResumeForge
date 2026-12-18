"""
Resume URL configuration for ResumeForge.
"""

from django.urls import path, include
from rest_framework.routers import SimpleRouter

from .views import ResumeViewSet, ResumeSectionViewSet

router = SimpleRouter()
router.register(r"", ResumeViewSet, basename="resume")

section_router = SimpleRouter()
section_router.register(r"sections", ResumeSectionViewSet, basename="resume-section")

urlpatterns = [
    path("", include(router.urls)),
    path("<uuid:resume_pk>/", include(section_router.urls)),
]
