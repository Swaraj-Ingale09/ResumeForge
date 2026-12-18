"""
Development settings for ResumeForge project.
"""

from .base import *  # noqa: F401, F403

DEBUG = True

# Env-driven so containers can add their service name (`backend`). The
# default keeps plain local `manage.py runserver` working with no env set.
ALLOWED_HOSTS = env.list(  # noqa: F405
    "DJANGO_ALLOWED_HOSTS",
    default=["localhost", "127.0.0.1", "0.0.0.0", "backend", "[::1]"],
)

CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
]

# Use PostgreSQL (configured via .env).
# DB_* wins when explicitly set; otherwise fall back to DATABASE_URL so a
# container only has to provide one of the two.
if env("DB_HOST", default=""):  # noqa: F405
    DATABASES = {
        "default": {
            "ENGINE": env("DB_ENGINE", default="django.db.backends.postgresql"),  # noqa: F405
            "NAME": env("DB_NAME", default="resumeforge"),  # noqa: F405
            "USER": env("DB_USER", default="postgres"),  # noqa: F405
            "PASSWORD": env("DB_PASSWORD", default="postgres"),  # noqa: F405
            "HOST": env("DB_HOST", default="localhost"),  # noqa: F405
            "PORT": env("DB_PORT", default="5433"),  # noqa: F405
        }
    }
else:
    DATABASES = {
        "default": dj_database_url.config(  # noqa: F405
            default="postgresql://postgres:postgres@localhost:5433/resumeforge",
            conn_max_age=600,
            conn_health_checks=True,
        )
    }

EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = "smtp.gmail.com"
EMAIL_PORT = 587
EMAIL_USE_TLS = True
# Optional: Django must still boot when these are absent (e.g. inside the
# Docker image, where backend/.env is deliberately not copied in).
EMAIL_HOST_USER = env("EMAIL_HOST_USER", default="")  # noqa: F405
EMAIL_HOST_PASSWORD = env("EMAIL_HOST_PASSWORD", default="")  # noqa: F405
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL", default=EMAIL_HOST_USER)  # noqa: F405

LOGGING["loggers"]["apps"]["level"] = "DEBUG"  # noqa: F405

# Fall back to LocMemCache if Redis is not available
import socket  # noqa: E402

try:
    _redis_sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    _redis_sock.settimeout(1)
    _redis_sock.connect(("localhost", 6379))
    _redis_sock.close()
except (socket.timeout, ConnectionRefusedError, OSError):
    CACHES = {  # noqa: F811
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        }
    }
    SESSION_ENGINE = "django.contrib.sessions.backends.db"  # noqa: F811

# Dev override: allow cookies over HTTP localhost so cookie auth works
SESSION_COOKIE_SECURE = False  # noqa: F405
CSRF_COOKIE_SECURE = False  # noqa: F405
