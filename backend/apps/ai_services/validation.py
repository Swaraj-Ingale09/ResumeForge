"""
AI output validation schemas using DRF serializers.
Aligned with actual AI output shapes from services.py.
"""

from rest_framework import serializers


class BulletPointOutputSerializer(serializers.Serializer):
    """Validates AI-generated bullet points (from generate_bullets)."""
    enhanced_text = serializers.CharField(max_length=500)
    metrics = serializers.DictField(required=False, default=dict)
    keywords = serializers.ListField(
        child=serializers.CharField(max_length=100),
        required=False,
        default=[],
    )
    rating = serializers.IntegerField(min_value=1, max_value=10, default=5)


class ResumeAnalysisOutputSerializer(serializers.Serializer):
    """Validates AI resume analysis output (from analyze_resume)."""
    overall_score = serializers.FloatField(min_value=0, max_value=100)
    section_scores = serializers.DictField(
        child=serializers.FloatField(min_value=0, max_value=100),
        required=False,
        default=dict,
    )
    strengths = serializers.ListField(child=serializers.CharField(max_length=500))
    weaknesses = serializers.ListField(child=serializers.CharField(max_length=500))
    recommendations = serializers.ListField(
        child=serializers.CharField(max_length=500),
        required=False,
        default=[],
    )
    keyword_analysis = serializers.DictField(required=False, default=dict)
    ats_score = serializers.FloatField(min_value=0, max_value=100, default=0)
    formatting_score = serializers.FloatField(min_value=0, max_value=100, default=0)
    content_score = serializers.FloatField(min_value=0, max_value=100, default=0)
    impact_score = serializers.FloatField(min_value=0, max_value=100, default=0)


class CoverLetterOutputSerializer(serializers.Serializer):
    """Validates AI-generated cover letters (from generate_cover_letter)."""
    cover_letter = serializers.CharField(required=False)
    content = serializers.CharField(required=False)
    tone_analysis = serializers.DictField(required=False, default=dict)

    def validate(self, data):
        if "cover_letter" not in data and "content" not in data:
            raise serializers.ValidationError("Either 'cover_letter' or 'content' is required.")
        return data


class SkillGapOutputSerializer(serializers.Serializer):
    """Validates AI skill gap analysis output (from analyze_skill_gap)."""
    required_skills = serializers.ListField(child=serializers.DictField())
    matched_skills = serializers.ListField(child=serializers.DictField())
    missing_skills = serializers.ListField(child=serializers.DictField())
    nice_to_have = serializers.ListField(
        child=serializers.DictField(),
        required=False,
        default=[],
    )
    radar_scores = serializers.DictField(required=False, default=dict)
    priority_matrix = serializers.DictField(required=False, default=dict)
    career_trajectory = serializers.DictField(required=False, default=dict)
    market_intelligence = serializers.DictField(required=False, default=dict)
    executive_summary = serializers.CharField(max_length=5000, default="")
    overall_match = serializers.FloatField(min_value=0, max_value=100)
    parsed_jd = serializers.DictField(required=False, default=None)
    confidence_score = serializers.FloatField(min_value=0, max_value=1, required=False, default=0.5)


class SkillExtractionOutputSerializer(serializers.Serializer):
    """Validates AI skill extraction output (from extract_skills)."""
    skills = serializers.ListField(child=serializers.DictField())
    categories = serializers.DictField(required=False, default=dict)
    metadata = serializers.DictField(required=False, default=dict)


class InterviewQuestionsOutputSerializer(serializers.Serializer):
    """Validates AI interview question output (from generate_questions)."""
    questions = serializers.ListField(
        child=serializers.DictField(),
        min_length=1,
    )


class InterviewEvaluationOutputSerializer(serializers.Serializer):
    """Validates AI answer evaluation output."""
    score = serializers.IntegerField(min_value=0, max_value=100)
    evaluation = serializers.DictField()
    feedback = serializers.CharField(max_length=3000)


class InterviewFeedbackOutputSerializer(serializers.Serializer):
    """Validates AI session feedback output."""
    overall_score = serializers.IntegerField(min_value=0, max_value=100)
    communication_score = serializers.IntegerField(min_value=0, max_value=100)
    technical_score = serializers.IntegerField(min_value=0, max_value=100)
    problem_solving_score = serializers.IntegerField(min_value=0, max_value=100)
    confidence_score = serializers.IntegerField(min_value=0, max_value=100)
    strengths = serializers.ListField(child=serializers.CharField(max_length=300))
    areas_for_improvement = serializers.ListField(child=serializers.CharField(max_length=300))
    recommendations = serializers.ListField(
        child=serializers.CharField(max_length=300),
        required=False,
        default=[],
    )
    suggested_resources = serializers.ListField(
        child=serializers.CharField(max_length=300),
        required=False,
        default=[],
    )


class SummaryOutputSerializer(serializers.Serializer):
    """Validates AI summary generation output."""
    summary = serializers.CharField(max_length=2000)


class AIResponseValidator:
    """
    Validates AI outputs against schemas.
    Returns (is_valid, result) tuples.
    """

    SCHEMAS = {
        "bullet_point": BulletPointOutputSerializer,
        "resume_analysis": ResumeAnalysisOutputSerializer,
        "cover_letter": CoverLetterOutputSerializer,
        "skill_gap": SkillGapOutputSerializer,
        "skill_extraction": SkillExtractionOutputSerializer,
        "interview_questions": InterviewQuestionsOutputSerializer,
        "interview_evaluation": InterviewEvaluationOutputSerializer,
        "interview_feedback": InterviewFeedbackOutputSerializer,
        "summary": SummaryOutputSerializer,
    }

    @classmethod
    def validate(cls, schema_name, data):
        """Validate data against a named schema. Returns (is_valid, result)."""
        schema = cls.SCHEMAS.get(schema_name)
        if not schema:
            return False, {"error": f"Unknown schema: {schema_name}"}

        serializer = schema(data=data)
        if serializer.is_valid():
            return True, serializer.validated_data
        return False, serializer.errors

    @classmethod
    def validate_bullet(cls, data):
        return cls.validate("bullet_point", data)

    @classmethod
    def validate_analysis(cls, data):
        return cls.validate("resume_analysis", data)

    @classmethod
    def validate_cover_letter(cls, data):
        return cls.validate("cover_letter", data)

    @classmethod
    def validate_skill_gap(cls, data):
        return cls.validate("skill_gap", data)

    @classmethod
    def validate_skill_extraction(cls, data):
        return cls.validate("skill_extraction", data)

    @classmethod
    def validate_interview_questions(cls, data):
        return cls.validate("interview_questions", data)

    @classmethod
    def validate_interview_evaluation(cls, data):
        return cls.validate("interview_evaluation", data)

    @classmethod
    def validate_interview_feedback(cls, data):
        return cls.validate("interview_feedback", data)

    @classmethod
    def validate_summary(cls, data):
        return cls.validate("summary", data)
