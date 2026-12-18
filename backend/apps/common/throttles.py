"""
Custom throttle classes for ResumeForge.
Provides rate limiting for AI-intensive endpoints.
"""

from rest_framework.throttling import UserRateThrottle, AnonRateThrottle


class AIEndpointThrottle(UserRateThrottle):
    """
    Stricter rate limit for AI endpoints.
    Allows 30 requests per hour per user (vs 1000/hour global).
    """
    scope = "ai"
    rate = "30/hour"


class AIEndpointAnonThrottle(AnonRateThrottle):
    """Rate limit for unauthenticated AI endpoint access."""
    scope = "ai_anon"
    rate = "10/hour"


class ResumeAnalysisThrottle(UserRateThrottle):
    """Rate limit for resume analysis (expensive AI operation)."""
    scope = "resume_analysis"
    rate = "10/hour"


class BulletGenerationThrottle(UserRateThrottle):
    """Rate limit for bullet point generation."""
    scope = "bullet_generation"
    rate = "20/hour"


class CoverLetterThrottle(UserRateThrottle):
    """Rate limit for cover letter generation."""
    scope = "cover_letter"
    rate = "15/hour"


class SkillGapThrottle(UserRateThrottle):
    """Rate limit for skill gap analysis."""
    scope = "skill_gap"
    rate = "10/hour"


class InterviewThrottle(UserRateThrottle):
    """Rate limit for interview session operations."""
    scope = "interview"
    rate = "20/hour"


class ATSDetectionThrottle(UserRateThrottle):
    """Rate limit for ATS detection endpoint."""
    scope = "ats_detection"
    rate = "30/hour"


class ATSCompatibilityThrottle(UserRateThrottle):
    """Rate limit for ATS compatibility analysis endpoint."""
    scope = "ats_compatibility"
    rate = "20/hour"
