"""
AI services API URL configuration.
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.ai_services.views import (
    PromptTemplateViewSet,
    AIUsageLogViewSet,
    AIUsageSummaryViewSet,
    generate_summary,
    generate_resume_content,
)

router = DefaultRouter()
router.register(r"prompts", PromptTemplateViewSet, basename="prompt-template")
router.register(r"usage/logs", AIUsageLogViewSet, basename="ai-usage-log")
router.register(r"usage/summaries", AIUsageSummaryViewSet, basename="ai-usage-summary")

urlpatterns = [
    path("generate-summary/", generate_summary, name="ai-generate-summary"),
    path("generate-resume-content/", generate_resume_content, name="ai-generate-resume-content"),
    path("", include(router.urls)),
]
