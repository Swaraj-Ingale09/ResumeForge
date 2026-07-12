"""
Celery tasks for user-related email notifications.
"""

import logging

from celery import shared_task
from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)
User = get_user_model()


@shared_task(name="users.send_welcome_email", bind=True, max_retries=3)
def send_welcome_email_task(self, user_id):
    """
    Send welcome email to a newly registered user.
    Retries up to 3 times on failure with exponential backoff.
    """
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        logger.error("Welcome email task: user %s not found", user_id)
        return {"status": "error", "message": "User not found"}

    from apps.users.email import send_welcome_email

    try:
        result = send_welcome_email(user)
        if result:
            return {"status": "success", "email": user.email}
        else:
            raise Exception("send_welcome_email returned False")
    except Exception as exc:
        logger.exception("Welcome email task failed for user %s", user_id)
        raise self.retry(exc=exc, countdown=60 * (self.request.retries + 1))
