"""
Input validation schemas for ResumeForge API endpoints.
"""

from rest_framework import serializers


class PersonalInfoSerializer(serializers.Serializer):
    """Personal information validation."""
    first_name = serializers.CharField(max_length=100, required=False, default="")
    last_name = serializers.CharField(max_length=100, required=False, default="")
    email = serializers.EmailField(required=False, default="")
    phone = serializers.CharField(max_length=20, required=False, default="")
    location = serializers.CharField(max_length=200, required=False, default="")
    linkedin_url = serializers.URLField(required=False, default="")
    github_url = serializers.URLField(required=False, default="")
    portfolio_url = serializers.URLField(required=False, default="")
    website_url = serializers.URLField(required=False, default="")
    professional_title = serializers.CharField(max_length=200, required=False, default="")


class ExperienceSerializer(serializers.Serializer):
    """Work experience validation."""
    id = serializers.CharField(max_length=50, required=False)
    company = serializers.CharField(max_length=200, required=True)
    position = serializers.CharField(max_length=200, required=True)
    location = serializers.CharField(max_length=200, required=False, default="")
    start_date = serializers.CharField(max_length=20, required=True)
    end_date = serializers.CharField(max_length=20, required=False, default="")
    is_current = serializers.BooleanField(required=False, default=False)
    description = serializers.CharField(required=False, default="")
    highlights = serializers.ListField(
        child=serializers.CharField(max_length=500),
        required=False,
        default=[],
    )


class EducationSerializer(serializers.Serializer):
    """Education validation."""
    id = serializers.CharField(max_length=50, required=False)
    institution = serializers.CharField(max_length=200, required=True)
    degree = serializers.CharField(max_length=200, required=True)
    field_of_study = serializers.CharField(max_length=200, required=True)
    start_date = serializers.CharField(max_length=20, required=False, default="")
    end_date = serializers.CharField(max_length=20, required=False, default="")
    gpa = serializers.CharField(max_length=10, required=False, default="")
    highlights = serializers.ListField(
        child=serializers.CharField(max_length=500),
        required=False,
        default=[],
    )


class SkillSerializer(serializers.Serializer):
    """Skill validation."""
    id = serializers.CharField(max_length=50, required=False)
    name = serializers.CharField(max_length=100, required=True)
    category = serializers.CharField(max_length=50, required=False, default="technical")
    proficiency = serializers.ChoiceField(
        choices=["beginner", "intermediate", "advanced", "expert"],
        required=False,
        default="intermediate",
    )


class ProjectSerializer(serializers.Serializer):
    """Project validation."""
    id = serializers.CharField(max_length=50, required=False)
    name = serializers.CharField(max_length=200, required=True)
    description = serializers.CharField(required=False, default="")
    url = serializers.URLField(required=False, default="")
    github_url = serializers.URLField(required=False, default="")
    technologies = serializers.ListField(
        child=serializers.CharField(max_length=100),
        required=False,
        default=[],
    )
    highlights = serializers.ListField(
        child=serializers.CharField(max_length=500),
        required=False,
        default=[],
    )


class CertificationSerializer(serializers.Serializer):
    """Certification validation."""
    id = serializers.CharField(max_length=50, required=False)
    name = serializers.CharField(max_length=200, required=True)
    issuer = serializers.CharField(max_length=200, required=True)
    date_obtained = serializers.CharField(max_length=20, required=False, default="")
    expiry_date = serializers.CharField(max_length=20, required=False, default="")
    credential_id = serializers.CharField(max_length=200, required=False, default="")
    credential_url = serializers.URLField(required=False, default="")


class ResumeCreateSerializer(serializers.Serializer):
    """Resume creation validation."""
    title = serializers.CharField(max_length=200, required=True)
    template_id = serializers.CharField(max_length=100, required=False, default="modern")
    parsed_data = serializers.DictField(required=False, default=dict)


class ResumeUpdateSerializer(serializers.Serializer):
    """Resume update validation."""
    title = serializers.CharField(max_length=200, required=False)
    template_id = serializers.CharField(max_length=100, required=False)
    personal_info = PersonalInfoSerializer(required=False)
    summary = serializers.CharField(required=False)
    experience = ExperienceSerializer(many=True, required=False)
    education = EducationSerializer(many=True, required=False)
    skills = SkillSerializer(many=True, required=False)
    projects = ProjectSerializer(many=True, required=False)
    certifications = CertificationSerializer(many=True, required=False)


class BulletGenerationSerializer(serializers.Serializer):
    """Bullet point generation validation."""
    original_text = serializers.CharField(required=True, min_length=10, max_length=2000)
    category = serializers.ChoiceField(
        choices=["experience", "project", "achievement", "skill"],
        required=False,
        default="experience",
    )


class CoverLetterSerializer(serializers.Serializer):
    """Cover letter generation validation."""
    resume_id = serializers.UUIDField(required=True)
    job_title = serializers.CharField(max_length=200, required=True)
    company_name = serializers.CharField(max_length=200, required=True)
    job_description = serializers.CharField(required=False, default="")
    tone = serializers.ChoiceField(
        choices=["professional", "enthusiastic", "concise", "storytelling"],
        required=False,
        default="professional",
    )


class SkillGapSerializer(serializers.Serializer):
    """Skill gap analysis validation."""
    target_role = serializers.CharField(max_length=200, required=True)
    job_description = serializers.CharField(required=False, default="")
    current_skills = serializers.ListField(
        child=serializers.CharField(max_length=100),
        required=False,
        default=[],
    )


class InterviewQuestionSerializer(serializers.Serializer):
    """Interview question generation validation."""
    job_title = serializers.CharField(max_length=200, required=True)
    company = serializers.CharField(max_length=200, required=False, default="")
    job_description = serializers.CharField(required=False, default="")
    question_count = serializers.IntegerField(min_value=1, max_value=20, default=5)
    question_types = serializers.ListField(
        child=serializers.ChoiceField(choices=["behavioral", "technical", "situational", "cultural"]),
        required=False,
        default=["behavioral", "technical"],
    )
