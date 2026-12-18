"""
API views for Market Intelligence endpoints.
"""

import logging
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status
from .services import MarketIntelligenceService, DataIngestionService
from .serializers import (
    SalaryTrendRequestSerializer,
    SkillDemandRequestSerializer,
    MarketPositioningRequestSerializer,
    RoleEvolutionRequestSerializer,
    MarketPositioningResponseSerializer,
)

logger = logging.getLogger(__name__)


class SalaryTrendView(APIView):
    """
    GET /api/v1/market/salary-trends/
    Fetch salary trends for a role/location/experience combination.
    """
    permission_classes = [AllowAny]  # Can be public or authenticated

    def get(self, request):
        """Get salary trends with optional caching."""
        try:
            serializer = SalaryTrendRequestSerializer(data=request.query_params)
            if not serializer.is_valid():
                return Response(
                    {"errors": serializer.errors},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            data = serializer.validated_data
            result = MarketIntelligenceService.get_salary_trends(
                role=data["role"],
                location=data.get("location", "USA"),
                experience_level=data.get("experience", "mid")
            )
            
            return Response(result, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error in SalaryTrendView: {str(e)}")
            return Response(
                {"error": "Error fetching salary trends", "detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class SkillDemandView(APIView):
    """
    GET /api/v1/market/skill-demand/
    Get top in-demand skills for a role.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        """Get skill demand data."""
        try:
            serializer = SkillDemandRequestSerializer(data=request.query_params)
            if not serializer.is_valid():
                return Response(
                    {"errors": serializer.errors},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            data = serializer.validated_data
            result = MarketIntelligenceService.get_skill_demand(
                role=data["role"],
                location=data.get("location"),
                limit=data.get("limit", 20)
            )
            
            return Response(result, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error in SkillDemandView: {str(e)}")
            return Response(
                {"error": "Error fetching skill demand", "detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class MarketPositioningView(APIView):
    """
    POST /api/v1/market/positioning/
    Analyze user's market positioning vs role requirements.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        """Calculate market positioning."""
        try:
            serializer = MarketPositioningRequestSerializer(data=request.data)
            if not serializer.is_valid():
                return Response(
                    {"errors": serializer.errors},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            data = serializer.validated_data
            result = MarketIntelligenceService.get_market_positioning(
                user_skills=data["skills"],
                target_role=data["target_role"],
                location=data.get("location", "USA")
            )
            
            return Response(result, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error in MarketPositioningView: {str(e)}")
            return Response(
                {"error": "Error calculating market positioning", "detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class RoleEvolutionView(APIView):
    """
    GET /api/v1/market/role-evolution/
    Get career progression paths from current role.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        """Get role evolution paths."""
        try:
            serializer = RoleEvolutionRequestSerializer(data=request.query_params)
            if not serializer.is_valid():
                return Response(
                    {"errors": serializer.errors},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            data = serializer.validated_data
            result = MarketIntelligenceService.get_role_evolution(
                current_role=data["role"],
                years_ahead=data.get("years_ahead", 5)
            )
            
            return Response(result, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error in RoleEvolutionView: {str(e)}")
            return Response(
                {"error": "Error fetching role evolution", "detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class CompanyInsightView(APIView):
    """
    GET /api/v1/market/company-insights/
    Get insights about a specific company.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        """Get company insights."""
        try:
            company_name = request.query_params.get("company")
            if not company_name:
                return Response(
                    {"error": "company parameter is required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            result = MarketIntelligenceService.get_company_insights(company_name)
            return Response(result, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error in CompanyInsightView: {str(e)}")
            return Response(
                {"error": "Error fetching company insights", "detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class DataIngestionView(APIView):
    """
    POST /api/v1/market/data-ingest/seed/
    Admin endpoint to seed sample market data.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """Seed sample market data (admin only)."""
        try:
            # Check if user is staff/superuser
            if not request.user.is_staff:
                return Response(
                    {"error": "Permission denied"},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            result = DataIngestionService.seed_sample_data()
            return Response(result, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error in DataIngestionView: {str(e)}")
            return Response(
                {"error": "Error seeding data", "detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class HealthCheckView(APIView):
    """
    GET /api/v1/market/health/
    Simple health check for market intelligence service.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        """Check service health."""
        from .models import SalaryTrend
        
        try:
            # Try to query database
            count = SalaryTrend.objects.count()
            return Response({
                "status": "healthy",
                "service": "market_intelligence",
                "database_records": count,
            }, status=status.HTTP_200_OK)
        except Exception as e:
            logger.error(f"Health check failed: {str(e)}")
            return Response({
                "status": "unhealthy",
                "service": "market_intelligence",
                "error": str(e),
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
