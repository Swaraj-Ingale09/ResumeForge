"""
Tests for Analysis models.
"""

import pytest
from apps.users.models import User
from apps.resumes.models import Resume
from apps.analysis.models import ResumeAnalysis, BulletPoint, CoverLetter


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="analysis@test.com",
        username="analysisuser",
        password="TestPass123!",
    )


@pytest.fixture
def resume(user):
    return Resume.objects.create(
        user=user,
        title="Test Resume",
        parsed_data={"personal_info": {"first_name": "Test"}},
    )


@pytest.mark.django_db
class TestResumeAnalysis:
    """Tests for ResumeAnalysis model."""

    def test_create_analysis(self, resume):
        analysis = ResumeAnalysis.objects.create(
            user=resume.user,
            resume=resume,
            overall_score=75,
            ats_score=80,
            formatting_score=70,
            content_score=72,
            impact_score=68,
            section_scores={"experience": 80, "skills": 70},
            strengths=["Strong experience"],
            weaknesses=["Missing keywords"],
            recommendations={"skills": ["Add Python"]},
            processing_time_ms=1500,
        )
        assert analysis.overall_score == 75
        assert analysis.processing_time_ms == 1500

    def test_analysis_str(self, resume):
        analysis = ResumeAnalysis.objects.create(
            user=resume.user,
            resume=resume,
            overall_score=85,
        )
        assert "85" in str(analysis)

    def test_analysis_ordering(self, resume):
        ResumeAnalysis.objects.create(user=resume.user, resume=resume, overall_score=70)
        ResumeAnalysis.objects.create(user=resume.user, resume=resume, overall_score=90)
        analyses = list(resume.analyses.all())
        assert analyses[0].overall_score == 90
        assert analyses[1].overall_score == 70


@pytest.mark.django_db
class TestBulletPoint:
    """Tests for BulletPoint model."""

    def test_create_bullet(self, resume):
        bullet = BulletPoint.objects.create(
            user=resume.user,
            resume=resume,
            original_text="Managed team",
            enhanced_text="Led and mentored a cross-functional team of 8 engineers",
            category="experience",
            metrics={"team_size": 8},
            keywords=["leadership", "mentoring"],
            rating=8,
        )
        assert bullet.rating == 8
        assert "leadership" in bullet.keywords

    def test_bullet_str(self, resume):
        bullet = BulletPoint.objects.create(
            user=resume.user,
            resume=resume,
            original_text="Did stuff",
            enhanced_text="Implemented critical systems that improved performance",
        )
        assert "Implemented" in str(bullet)


@pytest.mark.django_db
class TestCoverLetter:
    """Tests for CoverLetter model."""

    def test_create_cover_letter(self, resume):
        letter = CoverLetter.objects.create(
            user=resume.user,
            resume=resume,
            job_title="Software Engineer",
            company_name="Tech Corp",
            content="Dear Hiring Manager,\n\nI am writing to express my interest...",
            tone="professional",
        )
        assert letter.word_count > 0
        assert letter.tone == "professional"

    def test_cover_letter_str(self, resume):
        letter = CoverLetter.objects.create(
            user=resume.user,
            resume=resume,
            job_title="Engineer",
            company_name="Acme",
            content="Test content",
        )
        assert "Acme" in str(letter)
