"""
Custom DRF permissions for ResumeForge.
"""

from rest_framework.permissions import BasePermission


class IsOwner(BasePermission):
    """
    Object-level permission: only the owner can access.
    Expects the object to have a `user` attribute.
    """

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user


class IsOwnerOrReadOnly(BasePermission):
    """
    Object-level permission: owner can edit, others can read.
    """

    def has_object_permission(self, request, view, obj):
        if request.method in ("GET", "HEAD", "OPTIONS"):
            return True
        return obj.user == request.user


class IsProUser(BasePermission):
    """
    Require Pro or Enterprise subscription.
    """

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_pro


class HasCredits(BasePermission):
    """
    Require sufficient credits for AI operations.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.has_credits(1)
