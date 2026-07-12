"""
Tests for User model.
"""

import pytest
from apps.users.models import User


@pytest.mark.django_db
class TestUserModel:
    """Tests for the custom User model."""

    def test_create_user(self):
        user = User.objects.create_user(
            email="unit@test.com",
            username="unittest",
            password="TestPass123!",
        )
        assert user.email == "unit@test.com"
        assert user.subscription_tier == "free"
        assert user.credits_remaining == 10
        assert user.is_pro is False

    def test_create_user_with_full_name(self):
        user = User.objects.create_user(
            email="name@test.com",
            username="nameuser",
            password="TestPass123!",
            first_name="John",
            last_name="Doe",
        )
        assert user.full_name == "John Doe"

    def test_create_pro_user(self):
        user = User.objects.create_user(
            email="pro@test.com",
            username="prouser",
            password="TestPass123!",
            subscription_tier="pro",
        )
        assert user.is_pro is True

    def test_create_enterprise_user(self):
        user = User.objects.create_user(
            email="ent@test.com",
            username="entuser",
            password="TestPass123!",
            subscription_tier="enterprise",
        )
        assert user.is_pro is True

    def test_has_credits(self):
        user = User.objects.create_user(
            email="credits@test.com",
            username="creditsuser",
            password="TestPass123!",
            credits_remaining=5,
        )
        assert user.has_credits(5) is True
        assert user.has_credits(6) is False

    def test_use_credits(self):
        user = User.objects.create_user(
            email="deduct@test.com",
            username="deductuser",
            password="TestPass123!",
            credits_remaining=5,
        )
        user.use_credits(3)
        assert user.credits_remaining == 2

    def test_use_credits_insufficient(self):
        user = User.objects.create_user(
            email="insufficient@test.com",
            username="insufficientuser",
            password="TestPass123!",
            credits_remaining=1,
        )
        with pytest.raises(ValueError, match="Insufficient credits"):
            user.use_credits(5)

    def test_user_str(self):
        user = User.objects.create_user(
            email="str@test.com",
            username="struser",
            password="TestPass123!",
        )
        assert str(user) == "str@test.com"

    def test_user_str_full_name_empty(self):
        user = User.objects.create_user(
            email="empty@test.com",
            username="emptyuser",
            password="TestPass123!",
        )
        assert user.full_name == ""
