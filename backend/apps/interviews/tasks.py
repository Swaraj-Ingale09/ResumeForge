"""
Celery tasks for interview coach — background processing.
"""

import asyncio
import logging
from celery import shared_task
from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)
User = get_user_model()


def _get_user(user_id):
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        logger.error("Task user %s not found", user_id)
        return None


def _run_coro(coro_factory):
    """Run a coroutine factory from synchronous Celery task code."""
    try:
        return asyncio.run(coro_factory())
    except RuntimeError:
        import concurrent.futures
        with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
            return pool.submit(asyncio.run, coro_factory()).result()


@shared_task(name="interviews.generate_questions", bind=True, max_retries=2)
def generate_questions_task(
    self, user_id, job_title, company="",
    job_description="", question_count=5,
    question_types=None
):
    """Generate interview questions in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage
    from .models import InterviewSession, InterviewQuestion

    ai_service = AIService()
    try:
        result = ai_service.generate_questions(
            job_title=job_title,
            company=company,
            job_description=job_description,
            question_count=question_count,
            question_types=question_types or ["behavioral"],
        )
    except Exception as e:
        logger.error("AI question generation failed: %s", e)
        return {"error": "Question generation temporarily unavailable"}

    log_ai_usage(user, "interview_questions")

    session = InterviewSession.objects.create(
        user=user,
        title=f"Practice: {job_title}",
        job_title=job_title,
        company=company,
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

    return {
        "session_id": str(session.id),
        "question_count": len(questions),
    }


@shared_task(name="interviews.evaluate_answer", bind=True, max_retries=2)
def evaluate_answer_task(self, user_id, session_id, question_id, answer, time_spent_seconds=0):
    """Evaluate an interview answer in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage
    from .models import InterviewSession, InterviewQuestion

    try:
        session = InterviewSession.objects.get(id=session_id, user=user)
        question = InterviewQuestion.objects.get(id=question_id, session=session)
    except (InterviewSession.DoesNotExist, InterviewQuestion.DoesNotExist):
        return {"error": "Session or question not found"}

    ai_service = AIService()
    prompt = f"""Evaluate this interview answer:

Question: {question.question_text}
Question Type: {question.question_type}
Expected Points: {', '.join(question.expected_points)}

Answer: {answer}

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
        result = _run_coro(
            lambda: ai_service._generate_json_safe(prompt, "You are an expert interview coach. Evaluate the answer.")
        )
    except Exception as e:
        logger.error("AI answer evaluation failed: %s", e)
        result = {"score": 50, "evaluation": {"strengths": [], "weaknesses": [], "improvements": []}, "feedback": "Evaluation temporarily unavailable."}

    question.answer = answer
    question.time_spent_seconds = time_spent_seconds
    question.score = result.get("score", 0)
    question.ai_evaluation = result
    question.save(update_fields=["answer", "time_spent_seconds", "score", "ai_evaluation"])

    log_ai_usage(user, "interview_answer_eval")

    return {
        "question_id": str(question.id),
        "score": question.score,
        "evaluation": result.get("evaluation", {}),
        "feedback": result.get("feedback", ""),
    }


@shared_task(name="interviews.complete_session", bind=True, max_retries=2)
def complete_session_task(self, user_id, session_id):
    """Complete interview session and generate feedback in background."""
    user = _get_user(user_id)
    if not user:
        return {"error": "User not found"}

    from apps.ai_services.services import AIService
    from apps.ai_services.usage_limit import log_ai_usage
    from .models import InterviewSession, InterviewFeedback

    try:
        session = InterviewSession.objects.get(id=session_id, user=user)
    except InterviewSession.DoesNotExist:
        return {"error": "Session not found"}

    questions = session.questions.all()
    if not questions.exists():
        return {"error": "No questions answered"}

    total_score = sum(q.score for q in questions) / questions.count()
    session.score = int(total_score)
    session.is_completed = True
    session.save(update_fields=["score", "is_completed"])

    ai_service = AIService()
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
        result = _run_coro(
            lambda: ai_service._generate_json_safe(prompt, "You are an expert interview coach. Provide constructive feedback.")
        )
    except Exception as e:
        logger.error("AI session feedback failed: %s", e)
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

    log_ai_usage(user, "interview_session_complete")

    return {
        "session_id": str(session.id),
        "overall_score": session.score,
    }
