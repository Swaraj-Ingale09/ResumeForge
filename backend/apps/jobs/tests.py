"""
Tests for Jobs models.
"""

import pytest
from apps.users.models import User
from apps.jobs.models import Job, JobActivity


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="jobs@test.com",
        username="jobsuser",
        password="TestPass123!",
    )


@pytest.fixture
def job(user):
    return Job.objects.create(
        user=user,
        title="Senior Software Engineer",
        company="Tech Corp",
        location="San Francisco, CA",
        is_remote=True,
        url="https://example.com/job",
        description="We are looking for a senior engineer...",
        requirements=["Python", "Django", "PostgreSQL"],
        salary_min=150000,
        salary_max=200000,
        status="applied",
        notes="Applied via referral",
    )


@pytest.mark.django_db
class TestJobModel:
    """Tests for Job model."""

    def test_create_job(self, job):
        assert job.title == "Senior Software Engineer"
        assert job.company == "Tech Corp"
        assert job.status == "applied"
        assert job.is_remote is True
        assert job.salary_min == 150000

    def test_job_str(self, job):
        assert str(job) == "Senior Software Engineer at Tech Corp"

    def test_job_default_status(self, user):
        job = Job.objects.create(user=user, title="Dev", company="Acme")
        assert job.status == "saved"

    def test_job_ordering(self, user):
        Job.objects.create(user=user, title="Job 1", company="A")
        Job.objects.create(user=user, title="Job 2", company="B")
        jobs = list(user.jobs.all())
        assert len(jobs) == 2

    def test_job_requirements_json(self, job):
        assert "Python" in job.requirements
        assert len(job.requirements) == 3


@pytest.mark.django_db
class TestJobActivity:
    """Tests for JobActivity model."""

    def test_create_activity(self, job):
        activity = JobActivity.objects.create(
            job=job,
            activity_type="status_change",
            description="Changed status from saved to applied",
            metadata={"old_status": "saved", "new_status": "applied"},
        )
        assert activity.activity_type == "status_change"
        assert activity.metadata["old_status"] == "saved"

    def test_activity_str(self, job):
        activity = JobActivity.objects.create(
            job=job,
            activity_type="note_added",
            description="Added follow-up note",
        )
        assert "note_added" in str(activity)
        assert "Senior" in str(activity)

    def test_activity_ordering(self, job):
        JobActivity.objects.create(job=job, activity_type="note_added", description="First")
        JobActivity.objects.create(job=job, activity_type="status_change", description="Second")
        activities = list(job.activities.all())
        assert len(activities) == 2
