"""
Tests for Portfolios models.
"""

import pytest
from apps.users.models import User
from apps.portfolios.models import Portfolio, PortfolioSection, PortfolioAnalytics


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="portfolio@test.com",
        username="portfoliouser",
        password="TestPass123!",
    )


@pytest.fixture
def portfolio(user):
    return Portfolio.objects.create(
        user=user,
        title="My Developer Portfolio",
        slug="my-dev-portfolio",
        description="Showcasing my best work",
        template_id="modern",
        is_published=True,
    )


@pytest.mark.django_db
class TestPortfolioModel:
    """Tests for Portfolio model."""

    def test_create_portfolio(self, portfolio):
        assert portfolio.title == "My Developer Portfolio"
        assert portfolio.slug == "my-dev-portfolio"
        assert portfolio.is_published is True
        assert portfolio.view_count == 0

    def test_portfolio_str(self, portfolio):
        assert "My Developer Portfolio" in str(portfolio)
        assert "portfolio@test.com" in str(portfolio)

    def test_increment_views(self, portfolio):
        portfolio.increment_views()
        portfolio.refresh_from_db()
        assert portfolio.view_count == 1
        portfolio.increment_views()
        portfolio.refresh_from_db()
        assert portfolio.view_count == 2

    def test_slug_unique(self, user):
        Portfolio.objects.create(user=user, title="A", slug="unique-slug")
        with pytest.raises(Exception):
            Portfolio.objects.create(user=user, title="B", slug="unique-slug")


@pytest.mark.django_db
class TestPortfolioSection:
    """Tests for PortfolioSection model."""

    def test_create_section(self, portfolio):
        section = PortfolioSection.objects.create(
            portfolio=portfolio,
            section_type="hero",
            title="Hero Section",
            content={"headline": "Hi, I'm a Developer"},
            order=0,
        )
        assert section.section_type == "hero"
        assert section.is_visible is True

    def test_section_ordering(self, portfolio):
        PortfolioSection.objects.create(portfolio=portfolio, section_type="skills", title="Skills", order=2)
        PortfolioSection.objects.create(portfolio=portfolio, section_type="hero", title="Hero", order=0)
        sections = list(portfolio.sections.all())
        assert sections[0].section_type == "hero"
        assert sections[1].section_type == "skills"


@pytest.mark.django_db
class TestPortfolioAnalytics:
    """Tests for PortfolioAnalytics model."""

    def test_create_analytics(self, portfolio):
        from datetime import date
        analytics = PortfolioAnalytics.objects.create(
            portfolio=portfolio,
            page_views=150,
            unique_visitors=45,
            average_time_seconds=120,
            bounce_rate=0.35,
            date=date.today(),
        )
        assert analytics.page_views == 150
        assert analytics.bounce_rate == 0.35

    def test_analytics_unique_constraint(self, portfolio):
        from datetime import date
        PortfolioAnalytics.objects.create(portfolio=portfolio, page_views=10, date=date(2025, 1, 1))
        with pytest.raises(Exception):
            PortfolioAnalytics.objects.create(portfolio=portfolio, page_views=20, date=date(2025, 1, 1))
