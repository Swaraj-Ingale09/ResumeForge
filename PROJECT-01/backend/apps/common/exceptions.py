"""
DRF custom exception handler, permissions, and renderers.
"""

from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Enhanced exception handler that adds consistent error formatting.
    """
    response = exception_handler(exc, context)

    if response is not None:
        error_data = {
            "status": "error",
            "code": response.status_code,
            "message": _get_error_message(response),
            "details": response.data,
        }
        response.data = error_data
    else:
        # Unhandled exceptions (500 errors)
        logger.exception("Unhandled exception: %s", exc)
        response = Response(
            {
                "status": "error",
                "code": 500,
                "message": "An internal server error occurred.",
                "details": {},
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return response


def _get_error_message(response):
    """Extract a human-readable message from the response."""
    if isinstance(response.data, dict):
        if "detail" in response.data:
            return str(response.data["detail"])
        if "message" in response.data:
            return str(response.data["message"])
    if isinstance(response.data, list):
        return str(response.data[0])
    return f"Request failed with status {response.status_code}"
