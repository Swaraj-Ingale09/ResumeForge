"""
Analysis URL configuration for ResumeForge.
"""

from django.urls import path, include
from rest_framework.routers import SimpleRouter

from .views import ResumeAnalysisViewSet, BulletPointViewSet, CoverLetterViewSet

router = SimpleRouter()
router.register(r"analyses", ResumeAnalysisViewSet, basename="analysis")
router.register(r"bullets", BulletPointViewSet, basename="bullet")
router.register(r"cover-letters", CoverLetterViewSet, basename="cover-letter")

urlpatterns = [
    path("", include(router.urls)),
]
