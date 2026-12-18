# ============================================
# Multi-stage Dockerfile for Django Backend
# ============================================

# Stage 1: Build dependencies
FROM python:3.13-slim AS builder

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
# NOTE: build context is the repo root (docker-compose.yml `context: .`),
# so paths must be prefixed with `backend/`.
COPY backend/requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

# Stage 2: Production image
FROM python:3.13-slim AS production

# Security: Run as non-root user
RUN groupadd -r resumeforge && useradd -r -g resumeforge resumeforge

WORKDIR /app

# Install runtime dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    curl \
    netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

# Copy installed dependencies from builder
COPY --from=builder /install /usr/local

# Copy application code
# Context is the repo root, so pull in only the backend tree. This puts
# manage.py/config/apps at /app (where entrypoint.sh expects them).
COPY backend/ .

# Create necessary directories
RUN mkdir -p /app/staticfiles /app/media /app/logs \
    && chown -R resumeforge:resumeforge /app

# Switch to non-root user
USER resumeforge

# Expose port
EXPOSE 8000

# Wire the entrypoint so migrations, collectstatic and health checks run
# before gunicorn starts. The script is copied from the repo.
COPY --chown=resumeforge:resumeforge backend/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]

# Health check (after entrypoint completes, gunicorn serves the port)
HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=40s \
    CMD curl -f http://localhost:8000/health/ || exit 1

# Default command; the entrypoint will migrate/collect then run gunicorn.
CMD ["gunicorn", "config.wsgi:application", \
     "--bind", "0.0.0.0:8000", \
     "--workers", "4", \
     "--threads", "2", \
     "--timeout", "120", \
     "--access-logfile", "-", \
     "--error-logfile", "-"]
