"""
Tests for Resume model.
"""

import pytest
from apps.users.models import User
from apps.resumes.models import Resume, ResumeSection, ResumeVersion


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="resume@test.com",
        username="resumeuser",
        password="TestPass123!",
    )


@pytest.fixture
def resume(user):
    return Resume.objects.create(
        user=user,
        title="Software Engineer Resume",
        template_id="modern",
        parsed_data={
            "personal_info": {
                "first_name": "John",
                "last_name": "Doe",
                "email": "john@test.com",
                "phone": "555-0123",
                "location": "New York, NY",
            },
            "summary": "Experienced software engineer",
            "experience": [
                {
                    "company": "Tech Corp",
                    "position": "Senior Engineer",
                    "highlights": ["Led team of 5"],
                }
            ],
            "skills": [{"name": "Python", "category": "technical", "proficiency": "advanced"}],
        },
    )


@pytest.mark.django_db
class TestResumeModel:
    """Tests for the Resume model."""

    def test_create_resume(self, resume):
        assert resume.title == "Software Engineer Resume"
        assert resume.template_id == "modern"
        assert resume.status == "draft"
        assert resume.version == 1
        assert resume.is_public is False

    def test_resume_str(self, resume):
        assert str(resume) == "Software Engineer Resume - resume@test.com"

    def test_resume_public_token_generation(self, user):
        resume = Resume.objects.create(
            user=user,
            title="Public Resume",
            is_public=True,
        )
        assert resume.public_token is not None
        assert len(resume.public_token) == 16

    def test_resume_no_token_when_not_public(self, user):
        resume = Resume.objects.create(
            user=user,
            title="Private Resume",
            is_public=False,
        )
        assert resume.public_token is None


@pytest.mark.django_db
class TestResumeSection:
    """Tests for the ResumeSection model."""

    def test_create_section(self, resume):
        section = ResumeSection.objects.create(
            resume=resume,
            section_type="experience",
            title="Work Experience",
            content={"entries": []},
            order=1,
        )
        assert section.section_type == "experience"
        assert section.is_visible is True

    def test_section_ordering(self, resume):
        ResumeSection.objects.create(resume=resume, section_type="skills", title="Skills", order=2)
        ResumeSection.objects.create(resume=resume, section_type="experience", title="Experience", order=1)
        sections = list(resume.sections.all())
        assert sections[0].section_type == "experience"
        assert sections[1].section_type == "skills"


@pytest.mark.django_db
class TestResumeVersion:
    """Tests for the ResumeVersion model."""

    def test_create_version(self, resume):
        version = ResumeVersion.objects.create(
            resume=resume,
            version_number=1,
            snapshot=resume.parsed_data,
            change_notes="Initial version",
        )
        assert version.version_number == 1
        assert version.snapshot is not None

    def test_version_ordering(self, resume):
        ResumeVersion.objects.create(resume=resume, version_number=2, snapshot={})
        ResumeVersion.objects.create(resume=resume, version_number=1, snapshot={})
        versions = list(resume.versions.all())
        assert versions[0].version_number == 2
        assert versions[1].version_number == 1
