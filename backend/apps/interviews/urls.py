"""
Interview coach URL configuration for ResumeForge.
"""

from django.urls import path, include
from rest_framework.routers import SimpleRouter

from .views import InterviewSessionViewSet, InterviewQuestionViewSet

router = SimpleRouter()
router.register(r"sessions", InterviewSessionViewSet, basename="interview-session")

question_router = SimpleRouter()
question_router.register(r"questions", InterviewQuestionViewSet, basename="interview-question")

urlpatterns = [
    path("", include(router.urls)),
    path("<uuid:session_pk>/", include(question_router.urls)),
]
