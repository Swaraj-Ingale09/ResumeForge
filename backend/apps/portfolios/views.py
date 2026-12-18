"""
Portfolio builder views for ResumeForge.
"""

import uuid
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.request import Request
from rest_framework.response import Response
from django.db.models import Prefetch, F
from django.utils import timezone

from .models import Portfolio, PortfolioSection, PortfolioAnalytics
from .serializers import (
    PortfolioListSerializer,
    PortfolioDetailSerializer,
    PortfolioCreateSerializer,
    PortfolioSectionSerializer,
    PortfolioAnalyticsSerializer,
    PortfolioPublishSerializer,
)


class PortfolioViewSet(viewsets.ModelViewSet):
    """ViewSet for Portfolio CRUD operations."""

    queryset = Portfolio.objects.select_related("user", "resume").prefetch_related(
        Prefetch("sections", queryset=PortfolioSection.objects.order_by("order")),
        Prefetch("analytics", queryset=PortfolioAnalytics.objects.order_by("-date")[:30]),
        "github_projects",
    ).all()

    def get_serializer_class(self):
        if self.action == "list":
            return PortfolioListSerializer
        if self.action == "create":
            return PortfolioCreateSerializer
        return PortfolioDetailSerializer

    def get_queryset(self):
        """Filter portfolios by current user."""
        return Portfolio.objects.select_related("user", "resume").prefetch_related(
            Prefetch("sections", queryset=PortfolioSection.objects.order_by("order")),
            Prefetch("analytics", queryset=PortfolioAnalytics.objects.order_by("-date")[:30]),
            "github_projects",
        ).filter(user=self.request.user)

    def perform_create(self, serializer) -> None:
        """Set user on create."""
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    def publish(self, request: Request, pk: str = None) -> Response:
        """Toggle portfolio publication status."""
        portfolio = self.get_object()
        serializer = PortfolioPublishSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        portfolio.is_published = serializer.validated_data["publish"]
        if portfolio.is_published and not portfolio.slug:
            portfolio.slug = str(uuid.uuid4())[:8]
        portfolio.save(update_fields=["is_published", "slug"])
        return Response(PortfolioDetailSerializer(portfolio).data)

    @action(detail=True, methods=["post"])
    def duplicate(self, request: Request, pk: str = None) -> Response:
        """Duplicate a portfolio."""
        portfolio = self.get_object()
        new_portfolio = Portfolio.objects.create(
            user=request.user,
            title=f"{portfolio.title} (Copy)",
            slug=f"{portfolio.slug}-copy-{str(uuid.uuid4())[:8]}",
            description=portfolio.description,
            template_id=portfolio.template_id,
            theme=portfolio.theme,
            custom_css=portfolio.custom_css,
            resume=portfolio.resume,
        )
        for section in portfolio.sections.all():
            PortfolioSection.objects.create(
                portfolio=new_portfolio,
                section_type=section.section_type,
                title=section.title,
                content=section.content,
                order=section.order,
                is_visible=section.is_visible,
            )
        return Response(PortfolioDetailSerializer(new_portfolio).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["get"])
    def analytics(self, request: Request, pk: str = None) -> Response:
        """Get portfolio analytics."""
        portfolio = self.get_object()
        analytics = portfolio.analytics.all()[:30]
        serializer = PortfolioAnalyticsSerializer(analytics, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def track_view(self, request: Request, pk: str = None) -> Response:
        """Track a portfolio view using atomic F() increment."""
        portfolio = self.get_object()
        Portfolio.objects.filter(id=portfolio.id).update(view_count=F("view_count") + 1)
        today = timezone.now().date()
        analytics, created = PortfolioAnalytics.objects.get_or_create(
            portfolio=portfolio,
            date=today,
            defaults={"page_views": 1, "unique_visitors": 1},
        )
        if not created:
            PortfolioAnalytics.objects.filter(id=analytics.id).update(
                page_views=F("page_views") + 1,
                unique_visitors=F("unique_visitors") + 1,
            )
        return Response({"message": "View tracked"})

    @action(detail=False, methods=["get"], url_path="public/(?P<slug>[^/.]+)")
    def public_view(self, request: Request, slug: str = None) -> Response:
        """Get a public portfolio by slug."""
        try:
            portfolio = Portfolio.objects.get(slug=slug, is_published=True)
        except Portfolio.DoesNotExist:
            return Response(
                {"error": "Portfolio not found"},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = PortfolioDetailSerializer(portfolio)
        return Response(serializer.data)


class PortfolioSectionViewSet(viewsets.ModelViewSet):
    """ViewSet for PortfolioSection CRUD operations."""

    serializer_class = PortfolioSectionSerializer

    def get_queryset(self):
        """Filter sections by portfolio."""
        return PortfolioSection.objects.filter(portfolio__user=self.request.user)

    def perform_create(self, serializer) -> None:
        """Set portfolio on create."""
        portfolio_id = self.kwargs.get("portfolio_pk")
        portfolio = Portfolio.objects.get(id=portfolio_id, user=self.request.user)
        serializer.save(portfolio=portfolio)
