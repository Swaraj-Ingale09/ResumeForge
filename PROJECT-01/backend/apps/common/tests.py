"""
Tests for apps.common models: AuditTrail, SoftDeleteMixin.
"""

import pytest
from apps.common.models import AuditTrail, SoftDeleteMixin
from apps.users.models import User
from apps.resumes.models import Resume


@pytest.mark.django_db
class TestAuditTrail:
    """Tests for AuditTrail model."""

    def test_create_audit_trail(self):
        user = User.objects.create_user(
            email="audit@test.com", password="pass123", username="audituser"
        )
        trail = AuditTrail.objects.create(
            user=user,
            action="created",
            resource_type="resume",
            resource_id="abc-123",
            ip_address="127.0.0.1",
            user_agent="Mozilla/5.0",
        )
        assert trail.action == "created"
        assert trail.user == user
        assert trail.ip_address == "127.0.0.1"
        assert trail.user_agent == "Mozilla/5.0"

    def test_audit_trail_str(self):
        user = User.objects.create_user(
            email="auditstr@test.com", password="pass123", username="auditstruser"
        )
        trail = AuditTrail.objects.create(
            user=user,
            action="deleted",
            resource_type="resume",
            resource_id="xyz-789",
        )
        assert str(trail) == "deleted resume abc-123" or "deleted" in str(trail)

    def test_audit_trail_null_user(self):
        trail = AuditTrail.objects.create(
            action="system_cleanup",
            resource_type="system",
            resource_id="batch-001",
        )
        assert trail.user is None
        assert trail.action == "system_cleanup"

    def test_audit_trail_optional_fields(self):
        trail = AuditTrail.objects.create(
            action="viewed",
            resource_type="portfolio",
            resource_id="port-001",
        )
        assert trail.ip_address == ""
        assert trail.user_agent == ""
        assert trail.old_value is None
        assert trail.new_value is None

    def test_audit_trail_with_changes(self):
        user = User.objects.create_user(
            email="auditdiff@test.com", password="pass123", username="auditdiffuser"
        )
        trail = AuditTrail.objects.create(
            user=user,
            action="updated",
            resource_type="resume",
            resource_id="res-001",
            old_value={"title": "Old Resume"},
            new_value={"title": "New Resume"},
        )
        assert trail.old_value == {"title": "Old Resume"}
        assert trail.new_value == {"title": "New Resume"}


@pytest.mark.django_db
class TestSoftDeleteMixin:
    """Tests for SoftDeleteMixin via Resume model."""

    def test_soft_delete(self, user):
        resume = Resume.objects.create(user=user, title="Delete Me")
        resume_id = resume.id
        resume.delete()
        resume.refresh_from_db()
        assert resume.is_deleted is True

    def test_soft_delete_excludes_from_manager(self, user):
        Resume.objects.create(user=user, title="Visible")
        resume2 = Resume.objects.create(user=user, title="Deleted")
        resume2.delete()

        visible = Resume.objects.filter(user=user)
        assert visible.count() == 1
        assert visible.first().title == "Visible"

    def test_soft_delete_all(self, user):
        r1 = Resume.objects.create(user=user, title="R1")
        r2 = Resume.objects.create(user=user, title="R2")
        r1.delete()
        r2.delete()
        assert Resume.objects.filter(user=user).count() == 0

    def test_hard_delete(self, user):
        resume = Resume.objects.create(user=user, title="Hard Delete")
        resume_id = resume.id
        resume.hard_delete()
        with pytest.raises(Resume.DoesNotExist):
            Resume.objects.get(id=resume_id)
