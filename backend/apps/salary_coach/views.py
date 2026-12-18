"""
API views for Salary Negotiation Coach endpoints.
"""

import logging
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .models import NegotiationSession, NegotiationScript
from .serializers import (
    NegotiationSessionSerializer,
    NegotiationSessionCreateSerializer,
    NegotiationScriptSerializer,
    NegotiationPracticeSerializer,
)
from .services import (
    generate_market_context,
    generate_script,
    generate_practice_feedback,
)

logger = logging.getLogger(__name__)


class NegotiationSessionView(APIView):
    """
    POST /api/v1/salary-coach/sessions/
    Create a negotiation session with role, company, offered salary.
    Automatically fetches market intelligence data.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            serializer = NegotiationSessionCreateSerializer(data=request.data)
            if not serializer.is_valid():
                return Response(
                    {"errors": serializer.errors},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            data = serializer.validated_data
            offered_salary = float(data["offered_salary"])

            market_data = generate_market_context(
                role=data["target_role"],
                company=data["target_company"],
                offered_salary=offered_salary,
            )

            session = NegotiationSession.objects.create(
                user=request.user,
                target_role=data["target_role"],
                target_company=data["target_company"],
                offered_salary=data["offered_salary"],
                market_data=market_data,
            )

            result = NegotiationSessionSerializer(session).data
            return Response(result, status=status.HTTP_201_CREATED)

        except Exception as e:
            logger.error(f"Error creating negotiation session: {e}")
            return Response(
                {"error": "Failed to create negotiation session", "detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    def get(self, request):
        try:
            sessions = NegotiationSession.objects.filter(user=request.user)
            serializer = NegotiationSessionSerializer(sessions, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"Error listing negotiation sessions: {e}")
            return Response(
                {"error": "Failed to list sessions"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class NegotiationScriptView(APIView):
    """
    GET /api/v1/salary-coach/sessions/<uuid>/scripts/
    Generate negotiation scripts for a session.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, session_id):
        try:
            session = NegotiationSession.objects.get(
                id=session_id, user=request.user
            )
        except NegotiationSession.DoesNotExist:
            return Response(
                {"error": "Session not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        offered_salary = float(session.offered_salary)
        script_types = ["opening", "counter", "closing", "objection_handling"]
        scripts = []

        for script_type in script_types:
            existing = NegotiationScript.objects.filter(
                session=session, script_type=script_type
            ).first()
            if existing:
                scripts.append(existing)
                continue

            content, confidence = generate_script(
                script_type=script_type,
                role=session.target_role,
                company=session.target_company,
                offered_salary=offered_salary,
                market_data=session.market_data,
            )

            script = NegotiationScript.objects.create(
                session=session,
                script_type=script_type,
                content=content,
                confidence_score=confidence,
            )
            scripts.append(script)

        serializer = NegotiationScriptSerializer(scripts, many=True)
        return Response(
            {
                "session": NegotiationSessionSerializer(session).data,
                "scripts": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class NegotiationPracticeView(APIView):
    """
    POST /api/v1/salary-coach/sessions/<uuid>/practice/
    Practice mode - user responds, AI gives feedback.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, session_id):
        try:
            session = NegotiationSession.objects.get(
                id=session_id, user=request.user
            )
        except NegotiationSession.DoesNotExist:
            return Response(
                {"error": "Session not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = NegotiationPracticeSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"errors": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = serializer.validated_data
        offered_salary = float(session.offered_salary)

        feedback = generate_practice_feedback(
            user_response=data["user_response"],
            script_type=data["script_type"],
            role=session.target_role,
            company=session.target_company,
            offered_salary=offered_salary,
        )

        return Response(feedback, status=status.HTTP_200_OK)
