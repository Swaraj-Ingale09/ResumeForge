"""
Tests for User API endpoints.
"""

import pytest
from rest_framework import status
from apps.users.models import User


@pytest.mark.django_db
class TestUserRegistration:
    """Tests for user registration endpoint."""

    def test_register_success(self, api_client):
        response = api_client.post("/api/v1/auth/register/", {
            "email": "new@resumeforge.dev",
            "password": "StrongPass123!",
            "username": "newuser",
            "first_name": "New",
            "last_name": "User",
        })
        assert response.status_code == status.HTTP_201_CREATED
        assert "user" in response.data
        assert "message" in response.data
        assert response.cookies["rf_access_token"]["httponly"]
        assert response.cookies["rf_refresh_token"]["httponly"]

    def test_register_weak_password(self, api_client):
        response = api_client.post("/api/v1/auth/register/", {
            "email": "weak@resumeforge.dev",
            "password": "123",
            "username": "weakuser",
        })
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_duplicate_email(self, api_client, user):
        response = api_client.post("/api/v1/auth/register/", {
            "email": user.email,
            "password": "StrongPass123!",
            "username": "duplicate",
        })
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestUserLogin:
    """Tests for user login endpoint."""

    def test_login_success(self, api_client, user):
        response = api_client.post("/api/v1/auth/login/", {
            "email": user.email,
            "password": "TestPass123!",
        })
        assert response.status_code == status.HTTP_200_OK
        assert "user" in response.data
        assert "message" in response.data
        assert response.cookies["rf_access_token"]["httponly"]
        assert response.cookies["rf_refresh_token"]["httponly"]

    def test_login_invalid_credentials(self, api_client, user):
        response = api_client.post("/api/v1/auth/login/", {
            "email": user.email,
            "password": "wrongpassword",
        })
        assert response.status_code in (
            status.HTTP_400_BAD_REQUEST,
            status.HTTP_401_UNAUTHORIZED,
        )


@pytest.mark.django_db
class TestCookieAuthentication:
    def test_refresh_rotates_auth_cookies(self, api_client, user):
        login_response = api_client.post("/api/v1/auth/login/", {
            "email": user.email,
            "password": "TestPass123!",
        })
        assert login_response.status_code == status.HTTP_200_OK
        original_refresh_token = api_client.cookies["rf_refresh_token"].value

        refresh_response = api_client.post("/api/v1/auth/refresh/")

        assert refresh_response.status_code == status.HTTP_200_OK
        assert api_client.cookies["rf_refresh_token"].value != original_refresh_token
        assert refresh_response.cookies["rf_access_token"]["httponly"]
        assert refresh_response.cookies["rf_refresh_token"]["httponly"]


@pytest.mark.django_db
class TestUserProfile:
    """Tests for user profile endpoint."""

    def test_get_profile(self, authenticated_client, user):
        response = authenticated_client.get("/api/v1/users/me/")
        assert response.status_code == status.HTTP_200_OK
        assert response.data["email"] == user.email

    def test_update_profile(self, authenticated_client):
        response = authenticated_client.patch("/api/v1/users/me/", {
            "first_name": "Updated",
        })
        assert response.status_code == status.HTTP_200_OK

    def test_unauthenticated_access(self, api_client):
        response = api_client.get("/api/v1/users/me/")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
