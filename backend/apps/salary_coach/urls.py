"""
URL routing for Salary Negotiation Coach API endpoints.
"""

from django.urls import path
from .views import (
    NegotiationSessionView,
    NegotiationScriptView,
    NegotiationPracticeView,
)

app_name = "salary_coach"

urlpatterns = [
    path("sessions/", NegotiationSessionView.as_view(), name="sessions"),
    path(
        "sessions/<uuid:session_id>/scripts/",
        NegotiationScriptView.as_view(),
        name="scripts",
    ),
    path(
        "sessions/<uuid:session_id>/practice/",
        NegotiationPracticeView.as_view(),
        name="practice",
    ),
]
