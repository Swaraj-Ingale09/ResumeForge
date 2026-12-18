"""
URL routing for Market Intelligence API endpoints.
"""

from django.urls import path
from .views import (
    SalaryTrendView,
    SkillDemandView,
    MarketPositioningView,
    RoleEvolutionView,
    CompanyInsightView,
    DataIngestionView,
    HealthCheckView,
)

app_name = "market_intelligence"

urlpatterns = [
    # Public endpoints
    path("salary-trends/", SalaryTrendView.as_view(), name="salary-trends"),
    path("skill-demand/", SkillDemandView.as_view(), name="skill-demand"),
    path("positioning/", MarketPositioningView.as_view(), name="positioning"),
    path("role-evolution/", RoleEvolutionView.as_view(), name="role-evolution"),
    path("company-insights/", CompanyInsightView.as_view(), name="company-insights"),
    
    # Admin/Internal endpoints
    path("data-ingest/seed/", DataIngestionView.as_view(), name="data-seed"),
    path("health/", HealthCheckView.as_view(), name="health"),
]
