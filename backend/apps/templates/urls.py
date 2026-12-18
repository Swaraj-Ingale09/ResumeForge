"""
Resume Template URL configuration for ResumeForge.
"""

from django.urls import path
from .views import TemplateListView, TemplateDetailView, TemplateApplyView

urlpatterns = [
    path("", TemplateListView.as_view(), name="template-list"),
    path("<uuid:pk>/", TemplateDetailView.as_view(), name="template-detail"),
    path("<uuid:pk>/apply/", TemplateApplyView.as_view(), name="template-apply"),
]
