"""
Shared test fixtures for ResumeForge.
"""

import pytest
from rest_framework.test import APIClient
from apps.users.models import User


@pytest.fixture
def api_client():
    """DRF API test client."""
    return APIClient()


@pytest.fixture
def user(db):
    """Create a test user."""
    return User.objects.create_user(
        email="test@resumeforge.dev",
        username="testuser",
        password="TestPass123!",
        first_name="Test",
        last_name="User",
    )


@pytest.fixture
def user2(db):
    """Create a second test user."""
    return User.objects.create_user(
        email="user2@resumeforge.dev",
        username="testuser2",
        password="TestPass456!",
        first_name="Test2",
        last_name="User2",
    )


@pytest.fixture
def authenticated_client(db, user):
    """Authenticated API client using the shared user fixture."""
    client = APIClient()
    client.force_authenticate(user=user)
    return client
