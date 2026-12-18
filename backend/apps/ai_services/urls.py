"""
AI services API URL configuration.
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.ai_services.views import (
    PromptTemplateViewSet,
    AIUsageLogViewSet,
    AIUsageSummaryViewSet,
    task_status,
    generate_summary,
    generate_resume_content,
    roast_resume,
    battle_resumes,
    generate_roadmap,
    generate_achievement,
    generate_github_bullets,
    tailor_resume,
    ai_rewrite_view,
)

router = DefaultRouter()
router.register(r"prompts", PromptTemplateViewSet, basename="prompt-template")
router.register(r"usage/logs", AIUsageLogViewSet, basename="ai-usage-log")
router.register(r"usage/summaries", AIUsageSummaryViewSet, basename="ai-usage-summary")

urlpatterns = [
    path("task-status/<str:task_id>/", task_status, name="ai-task-status"),
    path("generate-summary/", generate_summary, name="ai-generate-summary"),
    path("generate-resume-content/", generate_resume_content, name="ai-generate-resume-content"),
    path("roast-resume/", roast_resume, name="ai-roast-resume"),
    path("battle-resumes/", battle_resumes, name="ai-battle-resumes"),
    path("generate-roadmap/", generate_roadmap, name="ai-generate-roadmap"),
    path("generate-achievement/", generate_achievement, name="ai-generate-achievement"),
    path("generate-github-bullets/", generate_github_bullets, name="ai-generate-github-bullets"),
    path("tailor-resume/", tailor_resume, name="ai-tailor-resume"),
    path("rewrite/", ai_rewrite_view, name="ai-rewrite"),
    path("", include(router.urls)),
]
