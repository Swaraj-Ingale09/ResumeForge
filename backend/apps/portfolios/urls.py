"""
Portfolio builder URL configuration for ResumeForge.
"""

from django.urls import path, include
from rest_framework.routers import SimpleRouter

from .views import PortfolioViewSet, PortfolioSectionViewSet

router = SimpleRouter()
router.register(r"", PortfolioViewSet, basename="portfolio")

section_router = SimpleRouter()
section_router.register(r"sections", PortfolioSectionViewSet, basename="portfolio-section")

urlpatterns = [
    path("", include(router.urls)),
    path("<uuid:portfolio_pk>/", include(section_router.urls)),
]
