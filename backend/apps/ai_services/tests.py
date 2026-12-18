"""
Tests for AI Services.
"""

import pytest
from unittest.mock import patch, MagicMock
from apps.ai_services.services import AIService


class TestAIService:
    """Tests for the AIService orchestrator."""

    def test_service_initialization(self):
        service = AIService()
        assert service._provider is None

    def test_health_check_returns_dict(self):
        service = AIService()
        with patch.object(service, '_get_provider') as mock_provider:
            mock_provider.return_value = MagicMock()
            mock_provider.return_value.__class__.__name__ = "MockProvider"
            result = service.health_check()
            assert "provider" in result
            assert "healthy" in result

    def test_analyze_resume_returns_dict(self):
        service = AIService()
        with patch.object(service, '_generate_json_safe') as mock_gen:
            mock_gen.return_value = {
                "overall_score": 75,
                "section_scores": {"experience": 80},
                "strengths": ["Good experience"],
                "weaknesses": [],
                "recommendations": {},
            }
            result = service.analyze_resume(
                resume_data={"personal_info": {"name": "Test"}},
            )
            assert "overall_score" in result
            assert "processing_time_ms" in result

    def test_generate_bullets_returns_dict(self):
        service = AIService()
        with patch.object(service, '_generate_json_safe') as mock_gen:
            mock_gen.return_value = {
                "enhanced_text": "Led team of 5 engineers",
                "metrics": {"team_size": 5},
                "keywords": ["leadership"],
                "rating": 8,
            }
            result = service.generate_bullets("Managed team")
            assert "enhanced_text" in result
            assert result["rating"] == 8

    def test_generate_bullets_fallback(self):
        service = AIService()
        with patch.object(service, '_generate_json_safe') as mock_gen:
            mock_gen.return_value = {}
            result = service.generate_bullets("Original text")
            assert result["enhanced_text"] == "Original text"
            assert result["rating"] == 5

    def test_generate_cover_letter_returns_dict(self):
        service = AIService()
        with patch.object(service, '_generate_json_safe') as mock_gen:
            mock_gen.return_value = {
                "content": "Dear Hiring Manager,\n\nI am interested...",
            }
            result = service.generate_cover_letter(
                resume_data={"summary": "Test"},
                job_title="Engineer",
                company_name="Acme",
            )
            assert "content" in result

    def test_generate_summary_returns_dict(self):
        service = AIService()
        with patch.object(service, '_generate_json_safe') as mock_gen:
            mock_gen.return_value = {
                "summary": "Experienced professional with 5+ years...",
            }
            result = service.generate_summary(
                personal_info={"name": "Test"},
                experience=[],
                skills=[],
            )
            assert "summary" in result

    def test_generate_questions_returns_dict(self):
        service = AIService()
        with patch.object(service, '_generate_json_safe') as mock_gen:
            mock_gen.return_value = {
                "questions": [
                    {"question_type": "behavioral", "question_text": "Tell me about a time..."}
                ],
            }
            result = service.generate_questions(
                job_title="Engineer",
                company="Acme",
            )
            assert "questions" in result
            assert len(result["questions"]) == 1
