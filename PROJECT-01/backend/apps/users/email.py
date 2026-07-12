"""
Email utilities for ResumeForge.
"""

import logging
from pathlib import Path

from django.core.mail import EmailMessage
from django.template.loader import render_to_string
from django.conf import settings

logger = logging.getLogger(__name__)


def send_welcome_email(user):
    """
    Send a welcome email to a newly registered user.
    Renders the HTML template with user context and sends via configured email backend.
    """
    first_name = user.first_name or user.username
    app_url = "http://localhost:3000"

    context = {
        "first_name": first_name,
        "email": user.email,
        "app_url": app_url,
    }

    try:
        html_content = render_to_string("emails/welcome.html", context)
    except Exception:
        logger.exception("Failed to render welcome email template for %s", user.email)
        return False

    subject = "Welcome to ResumeForge - Your Career Starts Here"

    msg = EmailMessage(
        subject=subject,
        body=html_content,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[user.email],
    )
    msg.content_subtype = "html"

    try:
        msg.send(fail_silently=False)
        logger.info("Welcome email sent to %s", user.email)
        return True
    except Exception:
        logger.exception("Failed to send welcome email to %s", user.email)
        return False
