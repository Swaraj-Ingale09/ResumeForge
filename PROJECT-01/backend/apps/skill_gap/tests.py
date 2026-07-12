"""
Tests for Skill Gap models.
"""

import pytest
from decimal import Decimal
from apps.users.models import User
from apps.skill_gap.models import SkillGapAnalysis, SkillGapProgress, SkillTaxonomy


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="skillgap@test.com",
        username="skillgapuser",
        password="TestPass123!",
    )


@pytest.fixture
def analysis(user):
    return SkillGapAnalysis.objects.create(
        user=user,
        target_role="Senior Software Engineer",
        current_skills=["Python", "Django", "PostgreSQL"],
        required_skills=["Python", "Django", "PostgreSQL", "Docker", "Kubernetes", "AWS"],
        matched_skills=["Python", "Django", "PostgreSQL"],
        missing_skills=["Docker", "Kubernetes", "AWS"],
        overall_match=50,
        executive_summary="Strong Python developer, needs cloud skills",
        processing_time_ms=2500,
    )


@pytest.mark.django_db
class TestSkillGapAnalysis:
    """Tests for SkillGapAnalysis model."""

    def test_create_analysis(self, analysis):
        assert analysis.target_role == "Senior Software Engineer"
        assert analysis.overall_match == 50
        assert len(analysis.missing_skills) == 3

    def test_analysis_str(self, analysis):
        assert "Senior Software Engineer" in str(analysis)
        assert "50%" in str(analysis)

    def test_analysis_ordering(self, user):
        SkillGapAnalysis.objects.create(user=user, target_role="Role A", overall_match=60)
        SkillGapAnalysis.objects.create(user=user, target_role="Role B", overall_match=80)
        analyses = list(user.skill_gap_analyses.all())
        assert analyses[0].overall_match == 80

    def test_analysis_empty_defaults(self, user):
        a = SkillGapAnalysis.objects.create(user=user, target_role="Dev")
        assert a.current_skills == []
        assert a.missing_skills == []
        assert a.overall_match == 0


@pytest.mark.django_db
class TestSkillGapProgress:
    """Tests for SkillGapProgress model."""

    def test_create_progress(self, user, analysis):
        progress = SkillGapProgress.objects.create(
            user=user,
            analysis=analysis,
            skill_name="Docker",
            category="devops",
            status="in_progress",
            current_level="beginner",
            target_level="intermediate",
            hours_invested=Decimal("12.5"),
            notes="Completed Docker Fundamentals course",
        )
        assert progress.status == "in_progress"
        assert progress.hours_invested == Decimal("12.5")

    def test_progress_str(self, user, analysis):
        p = SkillGapProgress.objects.create(
            user=user, analysis=analysis, skill_name="K8s", status="not_started"
        )
        assert "K8s" in str(p)
        assert "not_started" in str(p)

    def test_progress_unique_constraint(self, user, analysis):
        SkillGapProgress.objects.create(user=user, analysis=analysis, skill_name="Docker")
        with pytest.raises(Exception):
            SkillGapProgress.objects.create(user=user, analysis=analysis, skill_name="Docker")


@pytest.mark.django_db
class TestSkillTaxonomy:
    """Tests for SkillTaxonomy model."""

    def test_create_taxonomy(self):
        t = SkillTaxonomy.objects.create(
            name="Python",
            aliases=["python3", "cpython"],
            category="programming",
            subcategory="general-purpose",
            related_skills=["Django", "Flask"],
            market_demand=95,
            trending=True,
        )
        assert t.market_demand == 95
        assert t.trending is True

    def test_taxonomy_str(self):
        t = SkillTaxonomy.objects.create(name="Docker", category="devops")
        assert "Docker" in str(t)
        assert "devops" in str(t)

    def test_taxonomy_unique_name(self):
        SkillTaxonomy.objects.create(name="Python", category="lang")
        with pytest.raises(Exception):
            SkillTaxonomy.objects.create(name="Python", category="lang2")
