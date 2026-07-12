"""
Tests for AI services: prompt versioning, output validation, usage tracking.
"""

import pytest
from apps.ai_services.models import PromptTemplate
from apps.ai_services.validation import (
    AIResponseValidator,
    BulletPointOutputSerializer,
    ResumeAnalysisOutputSerializer,
    CoverLetterOutputSerializer,
    SkillGapOutputSerializer,
)
from apps.ai_services.models import AIUsageLog, AIUsageSummary
from apps.users.models import User


@pytest.mark.django_db
class TestPromptTemplate:
    """Tests for PromptTemplate model."""

    def test_create_template(self):
        tpl = PromptTemplate.objects.create(
            name="test_prompt",
            category="resume_analysis",
            version=1,
            template="Analyze this resume: {resume_text}",
            variables=["resume_text"],
        )
        assert tpl.version == 1
        assert tpl.is_active is True

    def test_render_template(self):
        tpl = PromptTemplate.objects.create(
            name="render_test",
            category="bullet_generation",
            version=1,
            template="Improve: {bullet} for {role}",
            variables=["bullet", "role"],
        )
        result = tpl.render(bullet="Built API", role="Backend Engineer")
        assert "Built API" in result
        assert "Backend Engineer" in result

    def test_get_active_version(self):
        PromptTemplate.objects.create(
            name="versioned",
            category="cover_letter",
            version=1,
            template="v1 template",
        )
        PromptTemplate.objects.create(
            name="versioned",
            category="cover_letter",
            version=2,
            template="v2 template",
        )
        active = PromptTemplate.get_active("versioned")
        assert active.version == 2

    def test_unique_together(self):
        PromptTemplate.objects.create(
            name="unique_test", category="skill_gap", version=1, template="test"
        )
        with pytest.raises(Exception):
            PromptTemplate.objects.create(
                name="unique_test", category="skill_gap", version=1, template="dup"
            )

    def test_soft_delete(self):
        tpl = PromptTemplate.objects.create(
            name="delete_me", category="career_advice", version=1, template="test"
        )
        tpl.delete()
        assert PromptTemplate.objects.filter(name="delete_me").count() == 0


@pytest.mark.django_db
class TestAIResponseValidation:
    """Tests for AIResponseValidator."""

    def test_validate_valid_bullet(self):
        valid, data = AIResponseValidator.validate_bullet({
            "text": "Increased revenue by 25%",
            "metrics": ["25% revenue increase"],
            "category": "achievement",
            "ats_score": 85.0,
            "impact_level": "high",
        })
        assert valid is True
        assert data["ats_score"] == 85.0

    def test_validate_invalid_bullet(self):
        valid, errors = AIResponseValidator.validate_bullet({
            "text": "",  # empty
            "category": "invalid_category",
        })
        assert valid is False

    def test_validate_valid_analysis(self):
        valid, data = AIResponseValidator.validate_analysis({
            "overall_score": 75.5,
            "category_scores": {
                "formatting": {"score": 80, "max": 100},
                "content": {"score": 70, "max": 100},
            },
            "strengths": ["Strong technical skills"],
            "weaknesses": ["Missing quantified achievements"],
            "suggestions": [{"type": "action", "text": "Add metrics"}],
            "ats_compatibility": {"score": 90},
        })
        assert valid is True

    def test_validate_analysis_score_out_of_range(self):
        valid, errors = AIResponseValidator.validate_analysis({
            "overall_score": 150,  # out of range
            "category_scores": {},
            "strengths": [],
            "weaknesses": [],
            "suggestions": [],
            "ats_compatibility": {},
        })
        assert valid is False

    def test_validate_valid_cover_letter(self):
        valid, data = AIResponseValidator.validate_cover_letter({
            "greeting": "Dear Hiring Manager,",
            "opening_paragraph": "I am excited to apply...",
            "body_paragraphs": ["My experience includes..."],
            "closing_paragraph": "Thank you for your consideration.",
            "sign_off": "Sincerely,",
            "tone": "formal",
            "word_count": 350,
        })
        assert valid is True

    def test_validate_valid_skill_gap(self):
        valid, data = AIResponseValidator.validate_skill_gap({
            "matched_skills": [{"name": "Python", "match": 95}],
            "missing_skills": [{"name": "Kubernetes", "importance": "high"}],
            "transferable_skills": [],
            "learning_path": [],
            "overall_match_percentage": 72.5,
            "priority_skills": ["Kubernetes"],
        })
        assert valid is True

    def test_validate_unknown_schema(self):
        valid, data = AIResponseValidator.validate("nonexistent_schema", {})
        assert valid is False
        assert "Unknown schema" in data.get("error", "")


@pytest.mark.django_db
class TestAIUsageTracking:
    """Tests for AIUsageLog and AIUsageSummary."""

    def test_log_usage(self):
        user = User.objects.create_user(
            email="usage@test.com", password="pass123", username="usageuser"
        )
        log = AIUsageLog.objects.create(
            user=user,
            provider="groq",
            model="qwen3.6-27b",
            task_type="resume_analysis",
            status="success",
            input_tokens=500,
            output_tokens=300,
            total_tokens=800,
            latency_ms=1200,
        )
        assert log.total_tokens == 800
        assert log.status == "success"

    def test_log_error(self):
        log = AIUsageLog.objects.create(
            provider="openai",
            model="gpt-4",
            task_type="cover_letter",
            status="error",
            error_message="Rate limited",
            error_code="429",
            retry_count=3,
        )
        assert log.error_code == "429"
        assert log.retry_count == 3

    def test_usage_summary(self):
        user = User.objects.create_user(
            email="summary@test.com", password="pass123", username="summaryuser"
        )
        from datetime import date
        summary = AIUsageSummary.objects.create(
            user=user,
            date=date.today(),
            provider="groq",
            task_type="resume_analysis",
            call_count=10,
            success_count=9,
            error_count=1,
            total_tokens=8000,
            total_cost_usd=0.05,
        )
        assert summary.success_count == 9
        assert float(summary.total_cost_usd) == 0.05
