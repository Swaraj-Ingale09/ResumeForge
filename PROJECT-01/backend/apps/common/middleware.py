"""
Audit middleware for automatically logging API changes.
"""

import json
import logging
from django.utils.deprecation import MiddlewareMixin

logger = logging.getLogger(__name__)


class AuditMiddleware(MiddlewareMixin):
    """Middleware that attaches request metadata for audit logging."""

    # Paths to exclude from audit logging
    EXCLUDED_PATHS = {
        "/health/",
        "/admin/",
        "/static/",
        "/media/",
    }

    def process_view(self, request, view_func, view_args, view_kwargs):
        """Attach audit context to request before view processing."""
        # Skip excluded paths
        if any(request.path.startswith(p) for p in self.EXCLUDED_PATHS):
            return None

        # Skip non-mutating methods by default (GET, HEAD, OPTIONS)
        if request.method in ("GET", "HEAD", "OPTIONS"):
            return None

        # Store request metadata for audit trail
        request._audit_data = {
            "method": request.method,
            "path": request.path,
            "user_id": str(getattr(request.user, "id", "")) if hasattr(request, "user") else "",
        }

        return None
