"""
Base Django settings for ResumeForge project.
"""

import os
from pathlib import Path
from datetime import timedelta

import dj_database_url
import environ

BASE_DIR = Path(__file__).resolve().parent.parent.parent

env = environ.Env()
environ.Env.read_env(os.path.join(BASE_DIR, ".env"), overrides=False)

SECRET_KEY = env("DJANGO_SECRET_KEY")
DEBUG = env.bool("DJANGO_DEBUG", default=False)
ALLOWED_HOSTS = env.list("DJANGO_ALLOWED_HOSTS", default=["localhost", "127.0.0.1"])

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "apps.common",
    "apps.users",
    "apps.resumes",
    "apps.analysis",
    "apps.ai_services",
    "apps.github_integration",
    "apps.jobs",
    "apps.portfolios",
    "apps.interviews",
    "apps.pdf_operations",
    "apps.skill_gap",
    "apps.market_intelligence",  # NEW: Market Intelligence Feature
    "apps.salary_coach",  # Salary Negotiation Coach
    "apps.templates",  # Resume Templates
    "drf_spectacular",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "apps.users.middleware.RequestIDMiddleware",
    "apps.users.middleware.SecurityHeadersMiddleware",
    "apps.users.middleware.RateLimitMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

DATABASES = {
    "default": dj_database_url.config(
        default=env(
            "DATABASE_URL",
            default="postgresql://postgres:postgres@localhost:5432/resumeforge",
        ),
        conn_max_age=600,
        conn_health_checks=True,
    )
}

AUTH_USER_MODEL = "users.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    # Custom minimum length enforced by serializers (10 chars); keep Django's validator consistent
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 10}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},

]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_DIRS = [BASE_DIR / "static"]
STORAGES = {
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}

MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ─── Email Configuration ────────────────────────────────────────────────────
EMAIL_BACKEND = env(
    "EMAIL_BACKEND",
    default="django.core.mail.backends.console.EmailBackend",
)
EMAIL_HOST = env("EMAIL_HOST", default="smtp.gmail.com")
EMAIL_PORT = env.int("EMAIL_PORT", default=587)
EMAIL_USE_TLS = env.bool("EMAIL_USE_TLS", default=True)
EMAIL_HOST_USER = env("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = env("EMAIL_HOST_PASSWORD", default="")
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL", default="ResumeForge <noreply@resumeforge.dev>")

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "apps.users.auth_backend.CookieJWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.IsAuthenticated",
    ),
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_FILTER_BACKENDS": [
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "100/hour",
        "user": "1000/hour",
        "ai": "30/hour",
        "ai_anon": "10/hour",
        "resume_analysis": "10/hour",
        "bullet_generation": "20/hour",
        "cover_letter": "15/hour",
        "skill_gap": "10/hour",
        "interview": "20/hour",
        "ats_detection": "30/hour",
        "ats_compatibility": "20/hour",
    },
    # drf-spectacular's generator asserts its own AutoSchema; without this
    # DRF falls back to rest_framework.schemas.openapi.AutoSchema and
    # /api/schema/ raises AssertionError (500).
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "EXCEPTION_HANDLER": "apps.common.exceptions.custom_exception_handler",
    "DEFAULT_RENDERER_CLASSES": [
        "apps.common.renderers.StandardJSONRenderer",
        "rest_framework.renderers.BrowsableAPIRenderer",
    ],
}

# ─── DRF Spectacular (API Documentation) ────────────────────────────────────
SPECTACULAR_SETTINGS = {
    "TITLE": "ResumeForge API",
    "DESCRIPTION": "AI-Powered Resume Builder, ATS Optimizer & Career Platform API",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "COMPONENT_SPLIT_REQUEST": True,
    "TAGS": [
        {"name": "Auth", "description": "Authentication & registration"},
        {"name": "Users", "description": "User profile management"},
        {"name": "Resumes", "description": "Resume CRUD & versioning"},
        {"name": "Analysis", "description": "Resume analysis & bullet generation"},
        {"name": "AI Services", "description": "AI content generation"},
        {"name": "Jobs", "description": "Job application tracker"},
        {"name": "Portfolios", "description": "Portfolio builder"},
        {"name": "Interviews", "description": "Interview coach"},
        {"name": "GitHub", "description": "GitHub integration"},
        {"name": "Skill Gap", "description": "Skill gap analysis"},
        {"name": "PDF", "description": "PDF parsing & generation"},
    ],
}

SIMPLE_JWT = {
    # Access token expires in 15 minutes (short-lived)
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=15),
    # Refresh token expires in 7 days
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    # Rotation: issue new refresh token on each use
    "ROTATE_REFRESH_TOKENS": True,
    # Blacklist old refresh tokens after rotation — DISABLED to prevent session loops
    "BLACKLIST_AFTER_ROTATION": False,
    # Algorithm
    "ALGORITHM": "HS256",
    # Auth header
    "AUTH_HEADER_TYPES": ("Bearer",),
    "AUTH_HEADER_NAME": "HTTP_AUTHORIZATION",
    # Token signing key (use Django secret key)
    "SIGNING_KEY": SECRET_KEY,
    # Verify signature on refresh
    "VERIFYING_KEY": None,
    # Audience and issuer
    "AUDIENCE": None,
    "ISSUER": None,
    # User ID field
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
}

# Read from env (comma-separated) so production origins don't require code
# changes. Falls back to local dev origins.
CORS_ALLOWED_ORIGINS = env.list(
    "CORS_ALLOWED_ORIGINS",
    default=["http://localhost:3000", "http://127.0.0.1:3000"],
)
CORS_ALLOW_CREDENTIALS = True

# Django requires exact scheme://host matches for CSRF on state-changing
# requests. Defaults to the same origins allowed by CORS.
CSRF_TRUSTED_ORIGINS = env.list(
    "CSRF_TRUSTED_ORIGINS",
    default=["http://localhost:3000", "http://127.0.0.1:3000"],
)

# Only trust X-Forwarded-For when explicitly running behind a proxy
# (nginx/ingress). Otherwise clients could spoof it to evade rate limits.
TRUST_PROXY = env.bool("TRUST_PROXY", default=False)

AI_PROVIDER = env("AI_PROVIDER", default="groq")
GROQ_API_KEY = env("GROQ_API_KEY", default="")
GROQ_MODEL = env("GROQ_MODEL", default="qwen/qwen3.6-27b")
OLLAMA_BASE_URL = env("OLLAMA_BASE_URL", default="http://localhost:11434")
OLLAMA_MODEL = env("OLLAMA_MODEL", default="llama3")
OPENAI_API_KEY = env("OPENAI_API_KEY", default="")
OPENAI_MODEL = env("OPENAI_MODEL", default="gpt-4")
ANTHROPIC_API_KEY = env("ANTHROPIC_API_KEY", default="")
ANTHROPIC_MODEL = env("ANTHROPIC_MODEL", default="claude-3-opus-20240229")

GITHUB_CLIENT_ID = env("GITHUB_CLIENT_ID", default="")
GITHUB_CLIENT_SECRET = env("GITHUB_CLIENT_SECRET", default="")
BACKEND_URL = env("BACKEND_URL", default="http://localhost:8000")
FRONTEND_URL = env("FRONTEND_URL", default="http://localhost:3000")

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "verbose": {
            "format": "[{asctime}] {levelname} {name} {message}",
            "style": "{",
        },
        "json": {
            "()": "pythonjsonlogger.json.JsonFormatter",
            "format": "%(asctime)s %(levelname)s %(name)s %(message)s %(pathname)s %(funcName)s %(lineno)d",
        },
        "simple": {
            "format": "{levelname} {message}",
            "style": "{",
        },
    },
    "filters": {
        "require_debug_true": {
            "()": "django.utils.log.RequireDebugTrue",
        },
        "require_debug_false": {
            "()": "django.utils.log.RequireDebugFalse",
        },
    },
    "handlers": {
        "console": {
            "level": "INFO",
            "class": "logging.StreamHandler",
            "formatter": "verbose",
            "filters": ["require_debug_true"],
        },
        "console_json": {
            "level": "INFO",
            "class": "logging.StreamHandler",
            "formatter": "json",
            "filters": ["require_debug_false"],
        },
        "file": {
            "level": "WARNING",
            "class": "logging.handlers.RotatingFileHandler",
            "filename": BASE_DIR / "logs" / "django.log",
            "maxBytes": 10485760,
            "backupCount": 5,
            "formatter": "json",
        },
        "file_ai": {
            "level": "INFO",
            "class": "logging.handlers.RotatingFileHandler",
            "filename": BASE_DIR / "logs" / "ai_services.log",
            "maxBytes": 10485760,
            "backupCount": 5,
            "formatter": "json",
        },
        "file_security": {
            "level": "WARNING",
            "class": "logging.handlers.RotatingFileHandler",
            "filename": BASE_DIR / "logs" / "security.log",
            "maxBytes": 10485760,
            "backupCount": 10,
            "formatter": "json",
        },
        "mail_admins": {
            "level": "ERROR",
            "filters": ["require_debug_false"],
            "class": "django.utils.log.AdminEmailHandler",
            "formatter": "json",
        },
    },
    "loggers": {
        "django": {
            "handlers": ["console", "console_json", "file"],
            "level": "INFO",
            "propagate": True,
        },
        "django.request": {
            "handlers": ["console_json", "file", "mail_admins"],
            "level": "INFO",
            "propagate": False,
        },
        "django.security": {
            "handlers": ["console_json", "file_security", "mail_admins"],
            "level": "WARNING",
            "propagate": False,
        },
        "apps.ai_services": {
            "handlers": ["console", "console_json", "file_ai"],
            "level": "INFO",
            "propagate": False,
        },
        "apps": {
            "handlers": ["console", "console_json", "file"],
            "level": "INFO",
            "propagate": True,
        },
        "apps.users": {
            "handlers": ["console_json", "file_security"],
            "level": "INFO",
            "propagate": False,
        },
        "celery": {
            "handlers": ["console_json", "file"],
            "level": "INFO",
            "propagate": False,
        },
    },
    "root": {
        "handlers": ["console_json", "file"],
        "level": "WARNING",
    },
}

# ─── Celery Configuration ────────────────────────────────────────────────────
CELERY_BROKER_URL = env("CELERY_BROKER_URL", default="redis://localhost:6379/1")
CELERY_RESULT_BACKEND = env("CELERY_RESULT_BACKEND", default="redis://localhost:6379/2")
CELERY_ACCEPT_CONTENT = ["json"]
CELERY_TASK_SERIALIZER = "json"
CELERY_RESULT_SERIALIZER = "json"
CELERY_TASK_TIME_LIMIT = 300  # 5 minutes hard limit
CELERY_TASK_SOFT_TIME_LIMIT = 240  # 4 minutes soft limit
CELERY_WORKER_CONCURRENCY = 4
CELERY_WORKER_MAX_TASKS_PER_CHILD = 100

CELERY_BEAT_SCHEDULE = {}

# Route patterns match TASK NAMES (e.g. "users.send_welcome_email"), not
# module paths. Unrouted tasks must land on a queue the worker consumes.
CELERY_TASK_ROUTES = {
    "ai_services.*": {"queue": "ai"},
    "analysis.*": {"queue": "ai"},
    "skill_gap.*": {"queue": "ai"},
    "interviews.*": {"queue": "ai"},
    "pdf_operations.*": {"queue": "ai"},
    "portfolios.*": {"queue": "default"},
    "users.*": {"queue": "default"},
}

CELERY_TASK_DEFAULT_QUEUE = "default"

# Queue definitions for workers
CELERY_TASK_QUEUES = {
    "ai": {
        "exchange": "ai",
        "routing_key": "ai",
    },
    "default": {
        "exchange": "default",
        "routing_key": "default",
    },
}

# ─── Redis Cache ────────────────────────────────────────────────────────────
REDIS_URL = env("REDIS_URL", default="redis://localhost:6379/0")

CACHES = {
    "default": {
        "BACKEND": "django_redis.cache.RedisCache",
        "LOCATION": REDIS_URL,
        "OPTIONS": {
            "CLIENT_CLASS": "django_redis.client.DefaultClient",
        },
        "KEY_PREFIX": "resumeforge",
        "TIMEOUT": 300,  # 5 minutes default cache timeout
    }
}

# Session storage in Redis
SESSION_ENGINE = "django.contrib.sessions.backends.cache"
SESSION_CACHE_ALIAS = "default"

# ─── Secure Cookie Settings ──────────────────────────────────────────────────
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SESSION_COOKIE_HTTPONLY = True
CSRF_COOKIE_HTTPONLY = True

# ─── Celery Periodic Tasks ───────────────────────────────────────────────────
CELERY_BEAT_SCHEDULE = {
    "clean-expired-tokens": {
        "task": "apps.users.tasks.clean_expired_tokens",
        "schedule": 86400.0,  # Daily
    },
    "purge-blacklisted-tokens": {
        "task": "apps.users.tasks.purge_blacklisted_tokens",
        "schedule": 86400.0,  # Daily
    },
    "aggregate-usage-stats": {
        "task": "apps.ai_services.tasks.aggregate_usage_stats",
        "schedule": 86400.0,  # Daily
    },
}
