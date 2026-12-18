"""
Email utilities for ResumeForge.
"""

import logging
from pathlib import Path

from django.core.mail import EmailMessage, EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings

logger = logging.getLogger(__name__)


def send_welcome_email(user):
    """
    Send a welcome email to a newly registered user.
    Renders the HTML template with user context and sends it as a multipart
    message (plain text fallback + HTML). Returns True on success, False on
    failure (the Celery task relies on the boolean result).
    """
    first_name = user.first_name or user.username
    dashboard_url = f"{settings.FRONTEND_URL}/dashboard"

    context = {
        "first_name": first_name,
        "email": user.email,
        "dashboard_url": dashboard_url,
        "app_url": settings.FRONTEND_URL,
    }

    try:
        html_content = render_to_string("emails/welcome.html", context)
    except Exception:
        logger.exception("Failed to render welcome email template for %s", user.email)
        return False

    subject = "Welcome to ResumeForge - Your Career Starts Here"

    plain_content = (
        f"Hello {first_name},\n\n"
        f"It's lovely to have you here.\n\n"
        f"We built ResumeForge around one quiet belief: your experience deserves\n"
        f"to be seen, and the path to your next role should feel clear - never\n"
        f"chaotic. What once took days of formatting and guesswork now takes\n"
        f"minutes, with intelligent tools that know exactly what recruiters and\n"
        f"ATS systems look for.\n\n"
        f"Your workspace is ready. Here's where to begin:\n\n"
        f"  1. Build with confidence - craft an ATS-ready resume with AI guidance.\n"
        f"  2. Refine with precision - see your score with actionable feedback.\n"
        f"  3. Land what's next - tailor to any role and track every application.\n\n"
        f"Open your dashboard: {dashboard_url}\n\n"
        f"It's a pleasure to have you here.\n"
        f"Here's to the next step in your story.\n"
        f"- The ResumeForge Team\n\n"
        f"(c) 2026 ResumeForge"
    )

    msg = EmailMultiAlternatives(
        subject=subject,
        body=plain_content,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[user.email],
    )
    msg.attach_alternative(html_content, "text/html")

    try:
        msg.send(fail_silently=False)
        logger.info("Welcome email sent to %s", user.email)
        return True
    except Exception:
        logger.exception("Failed to send welcome email to %s", user.email)
        return False


def send_password_reset_email(user, token):
    """
    Send a password reset verification code to the user.
    Renders the HTML template with the 6-digit code and sends it as a
    multipart message (plain text fallback + HTML) for deliverability.
    Raises on failure so callers can handle cleanup.
    """
    first_name = user.first_name or user.username
    reset_url = f"{settings.FRONTEND_URL}/password-reset?email={user.email}"

    context = {
        "first_name": first_name,
        "token": token,
        "reset_url": reset_url,
    }

    html_content = render_to_string("emails/password_reset.html", context)

    plain_content = (
        f"Hello {first_name},\n\n"
        f"We received a request to reset the password for your ResumeForge account.\n\n"
        f"Your verification code is: {token}\n\n"
        f"This code is valid for 15 minutes and can only be used once.\n"
        f"Enter it here: {reset_url}\n\n"
        f"If you didn't request this, you can safely ignore this email - your password\n"
        f"will remain unchanged. For your security, never share this code with anyone.\n\n"
        f"-\n"
        f"ResumeForge Team\n"
        f"(c) 2026 ResumeForge"
    )

    msg = EmailMultiAlternatives(
        subject="Your ResumeForge password reset code",
        body=plain_content,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[user.email],
    )
    msg.attach_alternative(html_content, "text/html")

    msg.send(fail_silently=False)
    logger.info("Password reset email sent to %s", user.email)
