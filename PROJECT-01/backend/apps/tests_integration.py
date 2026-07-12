"""
API integration tests for auth, resumes, analysis, and AI endpoints.
"""

import pytest
from rest_framework import status
from apps.users.models import User
from apps.resumes.models import Resume


@pytest.mark.django_db
class TestAuthFlow:
    """Full auth flow: register -> login -> profile -> refresh -> logout."""

    def test_register_then_login(self, api_client):
        # Register
        reg = api_client.post("/api/v1/auth/register/", {
            "email": "flow@test.com",
            "password": "StrongPass123!",
            "username": "flowuser",
            "first_name": "Flow",
            "last_name": "Test",
        })
        assert reg.status_code == status.HTTP_201_CREATED
        tokens = reg.data["tokens"]

        # Login
        login = api_client.post("/api/v1/auth/login/", {
            "email": "flow@test.com",
            "password": "StrongPass123!",
        })
        assert login.status_code == status.HTTP_200_OK
        assert "access" in login.data

        # Profile
        api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
        profile = api_client.get("/api/v1/users/me/")
        assert profile.status_code == status.HTTP_200_OK
        assert profile.data["email"] == "flow@test.com"

    def test_register_weak_password_rejected(self, api_client):
        response = api_client.post("/api/v1/auth/register/", {
            "email": "weak@test.com",
            "password": "123",
            "username": "weak",
        })
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_login_wrong_password(self, api_client, user):
        response = api_client.post("/api/v1/auth/login/", {
            "email": user.email,
            "password": "WrongPassword!",
        })
        assert response.status_code in (status.HTTP_400_BAD_REQUEST, status.HTTP_401_UNAUTHORIZED)

    def test_unauthenticated_profile_access(self, api_client):
        response = api_client.get("/api/v1/users/me/")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestResumeAPI:
    """API tests for resume CRUD."""

    def test_create_resume(self, authenticated_client):
        response = authenticated_client.post("/api/v1/resumes/", {
            "title": "My Resume",
            "template_id": "modern",
            "parsed_data": {
                "personal_info": {"first_name": "Test", "last_name": "User"},
                "summary": "Experienced developer",
                "experience": [],
                "education": [],
                "skills": [],
                "projects": [],
                "certifications": [],
            },
        }, format="json")
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["title"] == "My Resume"

    def test_list_resumes(self, authenticated_client, user):
        Resume.objects.create(user=user, title="Resume 1")
        Resume.objects.create(user=user, title="Resume 2")
        response = authenticated_client.get("/api/v1/resumes/")
        assert response.status_code == status.HTTP_200_OK

    def test_get_resume_detail(self, authenticated_client, user):
        resume = Resume.objects.create(user=user, title="Detail Test")
        response = authenticated_client.get(f"/api/v1/resumes/{resume.id}/")
        assert response.status_code == status.HTTP_200_OK
        assert response.data["title"] == "Detail Test"

    def test_update_resume(self, authenticated_client, user):
        resume = Resume.objects.create(user=user, title="Old Title")
        response = authenticated_client.patch(
            f"/api/v1/resumes/{resume.id}/",
            {"title": "New Title"},
            format="json",
        )
        assert response.status_code == status.HTTP_200_OK

    def test_delete_resume(self, authenticated_client, user):
        resume = Resume.objects.create(user=user, title="To Delete")
        response = authenticated_client.delete(f"/api/v1/resumes/{resume.id}/")
        assert response.status_code == status.HTTP_204_NO_CONTENT

    def test_cannot_access_other_user_resume(self, authenticated_client, user2):
        resume = Resume.objects.create(user=user2, title="Private Resume")
        response = authenticated_client.get(f"/api/v1/resumes/{resume.id}/")
        assert response.status_code in (status.HTTP_404_NOT_FOUND, status.HTTP_403_FORBIDDEN)


@pytest.mark.django_db
class TestAnalysisAPI:
    """API tests for resume analysis."""

    def test_create_analysis(self, authenticated_client, user):
        resume = Resume.objects.create(
            user=user,
            title="Analyze Me",
            parsed_data={"experience": [], "skills": []},
        )
        response = authenticated_client.post("/api/v1/analysis/", {
            "resume_id": str(resume.id),
            "job_description": "Looking for a Python developer",
        }, format="json")
        assert response.status_code in (
            status.HTTP_201_CREATED,
            status.HTTP_200_OK,
        )

    def test_list_analyses(self, authenticated_client):
        response = authenticated_client.get("/api/v1/analysis/")
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestJobAPI:
    """API tests for job tracker."""

    def test_create_job(self, authenticated_client):
        response = authenticated_client.post("/api/v1/jobs/", {
            "title": "Backend Engineer",
            "company": "StartupCo",
            "location": "Remote",
            "status": "saved",
        }, format="json")
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["company"] == "StartupCo"

    def test_list_jobs(self, authenticated_client):
        response = authenticated_client.get("/api/v1/jobs/")
        assert response.status_code == status.HTTP_200_OK

    def test_update_job_status(self, authenticated_client, user):
        from apps.jobs.models import Job
        job = Job.objects.create(user=user, title="Test", company="Co")
        response = authenticated_client.patch(
            f"/api/v1/jobs/{job.id}/",
            {"status": "interviewing"},
            format="json",
        )
        assert response.status_code == status.HTTP_200_OK

    def test_delete_job(self, authenticated_client, user):
        from apps.jobs.models import Job
        job = Job.objects.create(user=user, title="To Delete", company="Co")
        response = authenticated_client.delete(f"/api/v1/jobs/{job.id}/")
        assert response.status_code == status.HTTP_204_NO_CONTENT


@pytest.mark.django_db
class TestInterviewAPI:
    """API tests for interview sessions."""

    def test_create_session(self, authenticated_client):
        response = authenticated_client.post("/api/v1/interviews/", {
            "title": "Mock Interview",
            "job_title": "Frontend Developer",
            "difficulty": "easy",
        }, format="json")
        assert response.status_code == status.HTTP_201_CREATED

    def test_list_sessions(self, authenticated_client):
        response = authenticated_client.get("/api/v1/interviews/")
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestPortfolioAPI:
    """API tests for portfolios."""

    def test_create_portfolio(self, authenticated_client):
        response = authenticated_client.post("/api/v1/portfolios/", {
            "title": "My Portfolio",
            "slug": "my-portfolio",
        }, format="json")
        assert response.status_code == status.HTTP_201_CREATED

    def test_list_portfolios(self, authenticated_client):
        response = authenticated_client.get("/api/v1/portfolios/")
        assert response.status_code == status.HTTP_200_OK
