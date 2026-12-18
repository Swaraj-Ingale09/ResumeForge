"""
Interview coach views for ResumeForge.
"""

import asyncio
import logging
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.request import Request
from rest_framework.response import Response
from django.db.models import Prefetch

from .models import InterviewSession, InterviewQuestion, InterviewFeedback
from .serializers import (
    InterviewSessionListSerializer,
    InterviewSessionDetailSerializer,
    InterviewSessionCreateSerializer,
    InterviewQuestionSerializer,
    InterviewQuestionCreateSerializer,
    InterviewFeedbackSerializer,
    AnswerSubmitSerializer,
    GenerateQuestionsSerializer,
)
from apps.ai_services.usage_limit import (
    AIUsageLimitExceeded,
    check_usage_limit,
    log_ai_usage,
)
from apps.common.throttles import InterviewThrottle

logger = logging.getLogger(__name__)


class InterviewSessionViewSet(viewsets.ModelViewSet):
    """ViewSet for InterviewSession CRUD operations."""

    queryset = InterviewSession.objects.select_related("user").prefetch_related(
        Prefetch("questions", queryset=InterviewQuestion.objects.order_by("order")),
        "detailed_feedback",
    ).all()
    throttle_classes = [InterviewThrottle]
    search_fields = ["title", "job_title", "company"]
    ordering_fields = ["created_at", "score"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "list":
            return InterviewSessionListSerializer
        if self.action == "create":
            return InterviewSessionCreateSerializer
        return InterviewSessionDetailSerializer

    def get_queryset(self):
        """Filter sessions by current user."""
        return InterviewSession.objects.select_related("user").prefetch_related(
            Prefetch("questions", queryset=InterviewQuestion.objects.order_by("order")),
            "detailed_feedback",
        ).filter(user=self.request.user)

    def perform_create(self, serializer) -> None:
        """Set user on create."""
        serializer.save(user=self.request.user)

    @action(detail=False, methods=["post"])
    def generate_questions(self, request: Request) -> Response:
        """Generate interview questions using AI."""
        serializer = GenerateQuestionsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Enforce usage limits
        try:
            check_usage_limit(request.user)
        except AIUsageLimitExceeded as e:
            return Response(
                {
                    "error": str(e),
                    "limit_type": e.limit_type,
                    "current": e.current,
                    "maximum": e.maximum,
                    "resets_at": e.resets_at.isoformat() if e.resets_at else None,
                },
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        from apps.ai_services.services import AIService
        ai_service = AIService()

        try:
            result = ai_service.generate_questions(
                job_title=serializer.validated_data["job_title"],
                company=serializer.validated_data.get("company", ""),
                job_description=serializer.validated_data.get("job_description", ""),
                question_count=serializer.validated_data["question_count"],
                question_types=serializer.validated_data["question_types"],
            )
        except Exception as e:
            logger.error(f"AI question generation failed: {e}")
            result = {"questions": []}

        log_ai_usage(request.user, "interview_questions")

        session = InterviewSession.objects.create(
            user=request.user,
            title=f"Practice: {serializer.validated_data['job_title']}",
            job_title=serializer.validated_data["job_title"],
            company=serializer.validated_data.get("company", ""),
        )

        questions = result.get("questions", [])
        for i, q in enumerate(questions):
            InterviewQuestion.objects.create(
                session=session,
                question_type=q.get("question_type", "behavioral"),
                question_text=q.get("question_text", ""),
                expected_points=q.get("expected_points", []),
                order=i + 1,
            )
        session.question_count = len(questions)
        session.save(update_fields=["question_count"])

        return Response(InterviewSessionDetailSerializer(session).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"], url_path="questions/(?P<question_id>[^/.]+)/answer")
    def submit_answer(self, request: Request, pk: str = None, question_id: str = None) -> Response:
        """Submit an answer to a question."""
        session = self.get_object()
        try:
            question = InterviewQuestion.objects.get(id=question_id, session=session)
        except InterviewQuestion.DoesNotExist:
            return Response(
                {"error": "Question not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = AnswerSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        question.answer = serializer.validated_data["answer"]
        question.time_spent_seconds = serializer.validated_data.get("time_spent_seconds", 0)

        from apps.ai_services.services import AIService
        ai_service = AIService()

        try:
            prompt = f"""Evaluate this interview answer:

Question: {question.question_text}
Question Type: {question.question_type}
Expected Points: {', '.join(question.expected_points)}

Answer: {question.answer}

Return JSON format:
{{
    "score": <0-100>,
    "evaluation": {{
        "strengths": ["<strength>"],
        "weaknesses": ["<weakness>"],
        "improvements": ["<improvement>"]
    }},
    "feedback": "<overall feedback>"
}}"""
            try:
                result = asyncio.run(ai_service._generate_json_safe(prompt, "You are an expert interview coach. Evaluate the answer."))
            except RuntimeError:
                import concurrent.futures
                with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                    result = pool.submit(asyncio.run, ai_service._generate_json_safe(prompt, "You are an expert interview coach. Evaluate the answer.")).result()
        except Exception as e:
            logger.error(f"AI answer evaluation failed: {e}")
            result = {"score": 50, "evaluation": {"strengths": [], "weaknesses": [], "improvements": []}, "feedback": "Evaluation temporarily unavailable."}

        question.score = result.get("score", 0)
        question.ai_evaluation = result
        question.save(update_fields=["answer", "time_spent_seconds", "score", "ai_evaluation"])

        return Response(InterviewQuestionSerializer(question).data)

    @action(detail=True, methods=["post"])
    def complete(self, request: Request, pk: str = None) -> Response:
        """Complete an interview session and get feedback."""
        session = self.get_object()
        questions = session.questions.all()

        if not questions.exists():
            return Response(
                {"error": "No questions answered"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        total_score = sum(q.score for q in questions) / questions.count()
        session.score = int(total_score)
        session.is_completed = True
        session.save(update_fields=["score", "is_completed"])

        from apps.ai_services.services import AIService
        ai_service = AIService()

        try:
            qa_pairs = "\n".join([
                f"Q: {q.question_text}\nA: {q.answer}\nScore: {q.score}"
                for q in questions
            ])
            prompt = f"""Provide detailed feedback for this interview session:

Job Title: {session.job_title}
Company: {session.company}

Questions and Answers:
{qa_pairs}

Average Score: {total_score}

Return JSON format:
{{
    "overall_score": <0-100>,
    "communication_score": <0-100>,
    "technical_score": <0-100>,
    "problem_solving_score": <0-100>,
    "confidence_score": <0-100>,
    "strengths": ["<strength>"],
    "areas_for_improvement": ["<area>"],
    "recommendations": ["<recommendation>"],
    "suggested_resources": ["<resource>"]
}}"""
            try:
                result = asyncio.run(ai_service._generate_json_safe(prompt, "You are an expert interview coach. Provide constructive feedback."))
            except RuntimeError:
                import concurrent.futures
                with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                    result = pool.submit(asyncio.run, ai_service._generate_json_safe(prompt, "You are an expert interview coach. Provide constructive feedback.")).result()
        except Exception as e:
            logger.error(f"AI session feedback failed: {e}")
            result = {
                "overall_score": int(total_score),
                "communication_score": 0,
                "technical_score": 0,
                "problem_solving_score": 0,
                "confidence_score": 0,
                "strengths": [],
                "areas_for_improvement": [],
                "recommendations": [],
                "suggested_resources": [],
            }

        InterviewFeedback.objects.create(
            session=session,
            overall_score=result.get("overall_score", 0),
            communication_score=result.get("communication_score", 0),
            technical_score=result.get("technical_score", 0),
            problem_solving_score=result.get("problem_solving_score", 0),
            confidence_score=result.get("confidence_score", 0),
            strengths=result.get("strengths", []),
            areas_for_improvement=result.get("areas_for_improvement", []),
            recommendations=result.get("recommendations", []),
            suggested_resources=result.get("suggested_resources", []),
        )

        return Response(InterviewSessionDetailSerializer(session).data)


class InterviewQuestionViewSet(viewsets.ModelViewSet):
    """ViewSet for InterviewQuestion CRUD operations."""

    serializer_class = InterviewQuestionSerializer

    def get_queryset(self):
        """Filter questions by session."""
        return InterviewQuestion.objects.filter(session__user=self.request.user)

    def perform_create(self, serializer) -> None:
        """Set session on create."""
        session_id = self.kwargs.get("session_pk")
        session = InterviewSession.objects.get(id=session_id, user=self.request.user)
        serializer.save(session=session)
