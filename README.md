# ResumeForge

<p align="center">
  <strong>AI-powered resume building, ATS analysis, career planning, and job application management.</strong>
</p>

<p align="center">
  <a href="https://github.com/Swaraj-Ingale09/ResumeForge/actions/workflows/ci.yml">
    <img src="https://github.com/Swaraj-Ingale09/ResumeForge/actions/workflows/ci.yml/badge.svg" alt="CI status">
  </a>
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/Django-5.1-092E20?logo=django&logoColor=white" alt="Django">
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white" alt="Docker">
</p>

ResumeForge is a full-stack career platform that helps candidates create and version resumes, analyze their ATS compatibility, tailor content to job descriptions, identify skill gaps, prepare for interviews, track applications, and publish a professional portfolio.

> [!IMPORTANT]
> Never commit real API keys, database passwords, OAuth secrets, email credentials, or Django secret keys. Keep local secrets in ignored `.env` files and use GitHub Actions secrets or your deployment platform's secret manager in production.

---

## Platform Highlights

| Area | Capabilities |
|---|---|
| Resume workspace | Resume CRUD, sections, live editing, version history, templates, PDF/DOCX/JSON export |
| ATS and analysis | ATS scoring, compatibility simulation, resume parsing, job-description optimization, weak-bullet detection |
| AI writing | Summary, bullet, cover-letter, rewrite, achievement, GitHub-project, and resume-tailoring generation |
| Career tools | Skill-gap analysis, market intelligence, salary coaching, interview questions, sessions, and feedback |
| Job tracking | Application pipeline, status updates, role details, notes, and application statistics |
| GitHub integration | Repository discovery and generated resume project bullets |
| Portfolios | Public portfolio data and shareable portfolio links |
| Account security | Cookie-based JWT authentication, refresh rotation support, password reset, request IDs, throttling, and security headers |
| Operations | Docker Compose, Celery/Redis workers, health checks, Swagger/OpenAPI docs, Sentry hooks, Loki/Prometheus/Promtail, and pgAdmin |

---

## Application Preview

The primary routes include:

- `/resume/builder`
- `/resume/analyze`
- `/resume/jd-optimizer`
- `/resume/cover-letter`
- `/ats-simulator`
- `/skill-gap`
- `/career-roadmap`
- `/interview`
- `/jobs`
- `/portfolio`
- `/github`
- `/salary-coach`
- `/templates`

---

## Architecture

```text
Next.js 16 + React 19
        |
        | HTTP / cookie authentication
        v
Django 5.1 REST API
        |
        +--> PostgreSQL 16
        +--> Redis 7 + Celery
        +--> Groq / OpenAI / Anthropic / Ollama
        +--> GitHub API
        +--> PDF and DOCX processors
        +--> Sentry / structured logging
```

The frontend is an App Router application under `frontend/src/app`. The backend is a Django project with isolated apps for users, resumes, analysis, AI services, jobs, portfolios, interviews, GitHub integration, PDF operations, skill-gap analysis, market intelligence, salary coaching, and templates.

For the full design reference, see [ARCHITECTURE.md](ARCHITECTURE.md).

---

## Tech Stack

### Frontend

- Next.js 16.2
- React 19
- TypeScript 5
- Tailwind CSS 4
- Zustand
- React Hook Form and Zod
- Recharts
- Framer Motion
- Radix UI primitives
- jsPDF, html2canvas, DOCX, PDF.js, Mammoth, and react-pdf

### Backend

- Python 3.13 in CI
- Django 5.1
- Django REST Framework
- SimpleJWT
- Celery 5
- Redis
- PostgreSQL
- DRF Spectacular
- pytest and pytest-django
- PyPDF2, pdfminer, python-docx, and ReportLab

### Infrastructure

- Docker and Docker Compose
- GitHub Actions
- WhiteNoise
- Gunicorn
- Sentry
- Prometheus, Loki, and Promtail
- pgAdmin

---

## Repository Structure

```text
.
├── backend/
│   ├── apps/
│   │   ├── ai_services/
│   │   ├── analysis/
│   │   ├── common/
│   │   ├── github_integration/
│   │   ├── interviews/
│   │   ├── jobs/
│   │   ├── market_intelligence/
│   │   ├── pdf_operations/
│   │   ├── portfolios/
│   │   ├── resumes/
│   │   ├── salary_coach/
│   │   ├── skill_gap/
│   │   ├── templates/
│   │   └── users/
│   ├── config/
│   ├── templates/
│   ├── requirements.txt
│   └── manage.py
├── frontend/
│   ├── public/
│   └── src/
│       ├── app/
│       ├── components/
│       ├── lib/
│       ├── stores/
│       └── types/
├── loki/
├── prometheus/
├── promtail/
├── nginx/
├── scripts/
├── docker-compose.yml
├── docker-compose.prod.yml
└── docker-compose.monitoring.yml
```

---

## Quick Start with Docker

### Prerequisites

- Docker Desktop or Docker Engine
- Docker Compose
- Git
- Optional GPU support for local Ollama

### 1. Clone the repository

```bash
git clone https://github.com/Swaraj-Ingale09/ResumeForge.git
cd ResumeForge
```

### 2. Configure local environment variables

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

Replace placeholders and keep `.env` files untracked. Do not reuse development credentials outside local environments.

### 3. Start the application stack

```bash
docker compose up --build
```

### 4. Run migrations and create a superuser

```bash
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py createsuperuser
```

### 5. Open the applications

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000/api/v1 |
| Swagger UI | http://localhost:8000/api/docs |
| ReDoc | http://localhost:8000/api/redoc |
| OpenAPI schema | http://localhost:8000/api/schema |
| Health check | http://localhost:8000/health |
| pgAdmin, when enabled | http://localhost:5050 |

Useful Compose commands:

```bash
# Start only core services
docker compose up --build backend frontend db redis

# Start the optional database tools
docker compose --profile tools up pgadmin

# Follow service logs
docker compose logs -f backend frontend

# Stop and remove containers
docker compose down

# Stop and remove containers plus local volumes
docker compose down -v
```

---

## Manual Development Setup

### Backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

```powershell
# Windows PowerShell
.venv\Scripts\Activate.ps1
```

```bash
# macOS/Linux
source .venv/bin/activate
```

Install and run:

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The backend is available at `http://localhost:8000`.

### Frontend

```bash
cd frontend
npm ci
npm run dev
```

The frontend is available at `http://localhost:3000`.

---

## Environment Variables

Use `.env.example` files as templates. Secrets should be generated or created locally rather than copied from another environment.

### Core backend variables

| Variable | Purpose | Required |
|---|---|---|
| `DJANGO_SECRET_KEY` | Django signing and JWT signing key | Yes |
| `DJANGO_DEBUG` | Django debug mode | Local only |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hosts | Yes in production |
| `DATABASE_URL` | PostgreSQL connection URL | Yes |
| `REDIS_URL` | Redis connection URL | Yes for async features |
| `CELERY_BROKER_URL` | Celery broker | Production |
| `CELERY_RESULT_BACKEND` | Celery result backend | Production |

### AI provider variables

| Variable | Purpose | Required |
|---|---|---|
| `AI_PROVIDER` | `groq`, `openai`, `claude`, or `ollama` | Yes to enable AI |
| `GROQ_API_KEY` | Groq API credential | If Groq is selected |
| `GROQ_MODEL` | Groq model name | Optional |
| `OPENAI_API_KEY` | OpenAI API credential | If OpenAI is selected |
| `ANTHROPIC_API_KEY` | Anthropic API credential | If Claude is selected |
| `OLLAMA_BASE_URL` | Local Ollama base URL | If Ollama is selected |
| `OLLAMA_MODEL` | Ollama model name | Optional |

### Integration and operations variables

| Variable | Purpose | Required |
|---|---|---|
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID | Optional |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret | Optional |
| `SENTRY_DSN` | Sentry error-reporting DSN | Optional |
| `EMAIL_HOST` | SMTP host | Optional |
| `EMAIL_PORT` | SMTP port | Optional |
| `EMAIL_HOST_USER` | SMTP username | Optional |
| `EMAIL_HOST_PASSWORD` | SMTP password or app password | Optional |
| `NEXT_PUBLIC_API_URL` | Frontend API base URL | Yes |
| `NEXT_PUBLIC_APP_URL` | Public frontend URL | Yes |
| `POSTGRES_PASSWORD` | PostgreSQL password for Compose | Yes for non-default setup |
| `PGADMIN_DEFAULT_PASSWORD` | pgAdmin password | Optional tools profile |

### Generate a Django secret key

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

For production, set these values through the deployment platform. Do not place secrets in shell scripts or checked-in Compose files.

---

## API Overview

Interactive API documentation is available when Django is running:

- Swagger UI: `/api/docs/`
- ReDoc: `/api/redoc/`
- OpenAPI schema: `/api/schema/`

Main API groups:

| API area | Base path |
|---|---|
| Authentication and users | `/api/v1/auth/`, `/api/v1/users/` |
| Password reset | `/api/v1/password-reset/` |
| Resumes and sections | `/api/v1/resumes/` |
| Resume analysis | `/api/v1/analysis/` |
| AI generation | `/api/v1/ai/` |
| Skill-gap tools | `/api/v1/skill-gap/` |
| Job tracker | `/api/v1/jobs/` |
| Portfolios | `/api/v1/portfolios/` |
| Interviews | `/api/v1/interviews/` |
| GitHub integration | `/api/v1/github/` |
| PDF operations | `/api/v1/pdf/` |
| Market intelligence | `/api/v1/market/` |
| Salary coach | `/api/v1/salary-coach/` |
| Resume templates | `/api/v1/templates/` |

---

## Testing

### Backend

```bash
cd backend
python -m pytest -v
```

For coverage:

```bash
python -m pytest --cov=apps --cov-report=term-missing
```

### Frontend

```bash
cd frontend
npm run lint
npx tsc --noEmit
npm test
npm run build
```

Test and watch modes:

```bash
npm run test:watch
npm run test:coverage
```

---

## Monitoring and Observability

Start the monitoring stack with the dedicated Compose file:

```bash
docker compose -f docker-compose.monitoring.yml up -d
```

The repository includes Loki, Promtail, and Prometheus configuration for application and infrastructure logs and metrics.

---

## Production Deployment

Review [docker-compose.prod.yml](docker-compose.prod.yml) and configure production secrets before deployment.

At minimum, production deployments should define:

- `DJANGO_SECRET_KEY`
- `DATABASE_URL`
- `REDIS_URL`
- `CELERY_BROKER_URL`
- `CELERY_RESULT_BACKEND`
- `DJANGO_ALLOWED_HOSTS`
- `CORS_ALLOWED_ORIGINS`
- `ALLOWED_HOSTS`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_APP_URL`
- `POSTGRES_PASSWORD`
- Provider credentials required for enabled AI integrations

Build and start the production Compose stack:

```bash
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d
```

Run migrations after the backend is healthy:

```bash
docker compose -f docker-compose.prod.yml exec backend python manage.py migrate
```

---

## Security

- Use HTTPS and secure cookies in production.
- Keep service-role keys and OAuth secrets server-side.
- Rotate any credential that is accidentally committed or shared.
- Restrict CORS and Django allowed hosts.
- Use strong database and Redis passwords.
- Review dependency and container scan results from GitHub Actions.
- Do not log request bodies or credentials.
- Review the repository's `.gitignore` before committing local environment or build files.

---

## Contributing

1. Fork the repository.
2. Create a focused branch:

   ```bash
   git switch -c feature/your-feature
   ```

3. Make your changes and add focused tests.
4. Run linting, type checks, tests, and a frontend build.
5. Commit using Conventional Commits.
6. Open a pull request describing behavior and verification.

Examples:

```text
feat: add interview response scoring
fix: resolve resume version mismatch
docs: improve deployment setup
test: add skill-gap API coverage
```

---

## Roadmap

Potential next improvements include:

- Screenshot and live demo coverage
- Expanded end-to-end browser tests
- Improved provider failover and rate-limit handling
- OpenAPI-generated frontend SDK
- Background export pipeline
- Enhanced portfolio deployment
- Additional observability dashboards
- Production test coverage reports

---

## Support

- Open an issue for reproducible bugs or feature requests.
- Include environment, logs, and reproduction steps.
- Remove credentials and personal data before sharing logs or screenshots.
