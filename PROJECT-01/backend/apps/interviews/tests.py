"""
Tests for Interviews models.
"""

import pytest
from apps.users.models import User
from apps.interviews.models import InterviewSession, InterviewQuestion, InterviewFeedback


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="interview@test.com",
        username="interviewuser",
        password="TestPass123!",
    )


@pytest.fixture
def session(user):
    return InterviewSession.objects.create(
        user=user,
        title="Python Developer Interview",
        job_title="Python Developer",
        company="Tech Corp",
        difficulty="medium",
        question_count=5,
    )


@pytest.mark.django_db
class TestInterviewSession:
    """Tests for InterviewSession model."""

    def test_create_session(self, session):
        assert session.title == "Python Developer Interview"
        assert session.difficulty == "medium"
        assert session.is_completed is False
        assert session.score == 0

    def test_session_str(self, session):
        assert "Python Developer Interview" in str(session)
        assert "interview@test.com" in str(session)

    def test_session_defaults(self, user):
        s = InterviewSession.objects.create(user=user, title="Quick Q")
        assert s.question_count == 0
        assert s.duration_seconds == 0
        assert s.feedback == {}


@pytest.mark.django_db
class TestInterviewQuestion:
    """Tests for InterviewQuestion model."""

    def test_create_question(self, session):
        q = InterviewQuestion.objects.create(
            session=session,
            question_type="behavioral",
            question_text="Tell me about a time you solved a difficult bug.",
            expected_points=["Describe the problem", "Explain approach", "Show results"],
            order=1,
        )
        assert q.question_type == "behavioral"
        assert q.order == 1
        assert q.score == 0

    def test_question_str(self, session):
        q = InterviewQuestion.objects.create(
            session=session,
            question_type="technical",
            question_text="Explain the difference between REST and GraphQL APIs.",
            order=1,
        )
        assert "Q1:" in str(q)
        assert "REST" in str(q)

    def test_question_ordering(self, session):
        InterviewQuestion.objects.create(session=session, question_type="technical", question_text="Q2", order=2)
        InterviewQuestion.objects.create(session=session, question_type="behavioral", question_text="Q1", order=1)
        questions = list(session.questions.all())
        assert questions[0].order == 1
        assert questions[1].order == 2


@pytest.mark.django_db
class TestInterviewFeedback:
    """Tests for InterviewFeedback model."""

    def test_create_feedback(self, session):
        fb = InterviewFeedback.objects.create(
            session=session,
            overall_score=78,
            communication_score=85,
            technical_score=72,
            problem_solving_score=80,
            confidence_score=75,
            strengths=["Clear communication", "Good problem solving"],
            areas_for_improvement=["More specific examples"],
            recommendations=["Practice STAR method"],
            suggested_resources=["Cracking the Coding Interview"],
        )
        assert fb.overall_score == 78
        assert len(fb.strengths) == 2

    def test_feedback_str(self, session):
        fb = InterviewFeedback.objects.create(session=session, overall_score=80)
        assert "Python Developer Interview" in str(fb)

    def test_one_to_one_constraint(self, session):
        InterviewFeedback.objects.create(session=session, overall_score=80)
        with pytest.raises(Exception):
            InterviewFeedback.objects.create(session=session, overall_score=90)
