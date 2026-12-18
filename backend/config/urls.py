"""
Root URL configuration for ResumeForge project.
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)
from apps.users.views import (
    PasswordResetRequestView,
    PasswordResetVerifyView,
    PasswordResetCompleteView,
)
import django.db


def health_check(request):
    try:
        django.db.connection.ensure_connection()
        db_status = "connected"
    except Exception:
        db_status = "disconnected"

    return JsonResponse({
        "status": "healthy",
        "database": db_status,
        "version": "1.0.0",
    })


urlpatterns = [
    path("health/", health_check, name="health-check"),
    path("admin/", admin.site.urls),
    # API Schema
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    # Password Reset APIs
    path("api/v1/password-reset/request/", PasswordResetRequestView.as_view(), name="password_reset_request"),
    path("api/v1/password-reset/verify/", PasswordResetVerifyView.as_view(), name="password_reset_verify"),
    path("api/v1/password-reset/complete/", PasswordResetCompleteView.as_view(), name="password_reset_complete"),
    # API v1
    path("api/v1/", include("apps.users.urls")),
    path("api/v1/resumes/", include("apps.resumes.urls")),
    path("api/v1/analysis/", include("apps.analysis.urls")),
    path("api/v1/github/", include("apps.github_integration.urls")),
    path("api/v1/jobs/", include("apps.jobs.urls")),
    path("api/v1/portfolios/", include("apps.portfolios.urls")),
    path("api/v1/interviews/", include("apps.interviews.urls")),
    path("api/v1/pdf/", include("apps.pdf_operations.urls")),
    path("api/v1/ai/", include("apps.ai_services.urls")),
    path("api/v1/skill-gap/", include("apps.skill_gap.urls")),
    path("api/v1/market/", include("apps.market_intelligence.urls")),  # NEW: Market Intelligence
    path("api/v1/salary-coach/", include("apps.salary_coach.urls")),  # Salary Negotiation Coach
    path("api/v1/templates/", include("apps.templates.urls")),  # Resume Templates
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    try:
        import debug_toolbar
        urlpatterns = [
            path("__debug__/", include(debug_toolbar.urls)),
        ] + urlpatterns
    except ImportError:
        pass
