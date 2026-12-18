"""
User URL configuration for ResumeForge.
"""

from django.urls import path, include
from rest_framework.routers import SimpleRouter

from .auth_views import (
    CookieLoginView,
    CookieRefreshView,
    CookieLogoutView,
    CookieRegisterView,
    CookieMeView,
)
from .views import UserViewSet

router = SimpleRouter()
router.register(r"users", UserViewSet, basename="user")

urlpatterns = [
    path("auth/login/", CookieLoginView.as_view(), name="token_obtain_pair"),
    path("auth/refresh/", CookieRefreshView.as_view(), name="token_refresh"),
    path("auth/logout/", CookieLogoutView.as_view(), name="token_logout"),
    path("auth/register/", CookieRegisterView.as_view(), name="token_register"),
    path("auth/me/", CookieMeView.as_view(), name="auth_me"),
    path("", include(router.urls)),
]
