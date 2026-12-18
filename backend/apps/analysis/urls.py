"""
Analysis URL configuration for ResumeForge.
"""

from django.urls import path, include
from rest_framework.routers import SimpleRouter

from .views import ResumeAnalysisViewSet, BulletPointViewSet, CoverLetterViewSet
from .ats_views import ATSDetectionView, ATSCompatibilityView
from .tailoring_views import ResumeTailorView, ResumeTailorApplyView

router = SimpleRouter()
router.register(r"analyses", ResumeAnalysisViewSet, basename="analysis")
router.register(r"bullets", BulletPointViewSet, basename="bullet")
router.register(r"cover-letters", CoverLetterViewSet, basename="cover-letter")

urlpatterns = [
    path("ats/detect/", ATSDetectionView.as_view(), name="ats-detect"),
    path("ats/compatibility/", ATSCompatibilityView.as_view(), name="ats-compatibility"),
    path("tailor/", ResumeTailorView.as_view(), name="resume-tailor"),
    path("tailor/apply/", ResumeTailorApplyView.as_view(), name="resume-tailor-apply"),
    path("", include(router.urls)),
]
