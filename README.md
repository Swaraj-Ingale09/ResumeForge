# ResumeForge

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-black?logo=next.js&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/Django-092E20?logo=django&logoColor=white" alt="Django">
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL">
</p>

<p align="center">
  <strong>AI-Powered Resume Builder, ATS Optimizer & Career Platform</strong>
</p>

<p align="center">
  Build professional resumes, optimize for ATS systems, track job applications, and ace your interviews with AI-powered insights.
</p>

---

## Features

### Core Features
- **Resume Builder** - Drag-and-drop interface with multiple templates
- **ATS Score Analysis** - Real-time scoring against job descriptions
- **AI Content Generation** - Bullet points, summaries, and cover letters
- **Job Application Tracker** - Track your entire job search pipeline
- **Portfolio Generator** - Create stunning portfolios from your resume
- **Interview Prep** - AI-powered mock interviews and feedback

### AI-Powered Tools
- **Smart Bullet Points** - Generate impactful achievement bullets
- **Cover Letter Generator** - Tailored cover letters for each application
- **Skill Gap Analysis** - Identify missing skills for your target role
- **Resume Optimization** - AI suggestions to improve your resume
- **Interview Question Generator** - Practice with role-specific questions

### Technical Features
- **Multiple Templates** - 10+ professional resume templates
- **Real-time Preview** - See changes as you type
- **Version Control** - Track all resume versions
- **Export Options** - PDF, DOCX, and JSON exports
- **GitHub Integration** - Import projects from GitHub
- **Public Portfolios** - Deploy your portfolio with custom domains

---

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Supabase Client** - Authentication and real-time subscriptions

### Backend
- **Django 5.0** - Python web framework
- **Django REST Framework** - RESTful API
- **Celery** - Async task queue
- **PostgreSQL 16** - Primary database

### Infrastructure
- **Supabase** - Authentication, database, and storage
- **Redis** - Caching and message broker
- **Docker** - Containerized development
- **Ollama** - Local AI models (development)

### AI Integration
- **OpenAI GPT-4** - Content generation (production)
- **Anthropic Claude** - Advanced reasoning (production)
- **Ollama/Llama3** - Local AI (development)

---

## Getting Started

### Prerequisites

- **Node.js 24+** - [Download](https://nodejs.org/)
- **Python 3.14+** - [Download](https://python.org/)
- **Docker & Docker Compose** - [Download](https://docker.com/)
- **Git** - [Download](https://git-scm.com/)
- **Supabase Account** - [Sign up](https://supabase.com/)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/resumeforge.git
   cd resumeforge
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start with Docker (Recommended)**
   ```bash
   # Start all services
   docker-compose up -d

   # View logs
   docker-compose logs -f

   # Stop services
   docker-compose down
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000/api
   - pgAdmin (optional): http://localhost:5050

### Manual Setup

#### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start development server
python manage.py runserver
```

#### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## Development Workflow

### Project Structure

```
resumeforge/
├── backend/                 # Django backend
│   ├── apps/               # Django applications
│   │   ├── users/          # User management
│   │   ├── resumes/        # Resume CRUD
│   │   ├── analyses/       # ATS analysis
│   │   ├── jobs/           # Job tracking
│   │   ├── ai/             # AI integration
│   │   └── portfolios/     # Portfolio generation
│   ├── config/             # Django settings
│   ├── manage.py
│   └── requirements.txt
├── frontend/               # Next.js frontend
│   ├── app/                # App Router pages
│   ├── components/         # React components
│   ├── lib/                # Utilities
│   ├── hooks/              # Custom hooks
│   ├── types/              # TypeScript types
│   └── package.json
├── supabase/               # Supabase configuration
│   ├── migrations/         # Database migrations
│   └── seed.sql           # Sample data
├── docker-compose.yml
└── .env.example
```

### Git Workflow

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes and commit**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

3. **Push and create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

### Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `style:` - Code style
- `refactor:` - Code refactoring
- `test:` - Tests
- `chore:` - Maintenance

---

## API Documentation

### Base URL
```
http://localhost:8000/api/v1
```

### Authentication
All protected endpoints require a valid JWT token:
```
Authorization: Bearer <your-token>
```

### Endpoints

#### Resumes
- `GET /resumes` - List all resumes
- `POST /resumes` - Create new resume
- `GET /resumes/:id` - Get resume details
- `PUT /resumes/:id` - Update resume
- `DELETE /resumes/:id` - Delete resume
- `POST /resumes/:id/duplicate` - Duplicate resume
- `GET /resumes/:id/versions` - Get version history

#### Analyses
- `POST /analyses` - Analyze resume
- `GET /analyses/:id` - Get analysis results
- `GET /analyses/history` - Get analysis history

#### Job Applications
- `GET /jobs` - List all applications
- `POST /jobs` - Create application
- `PUT /jobs/:id` - Update application
- `DELETE /jobs/:id` - Delete application
- `GET /jobs/stats` - Get application statistics

#### AI Services
- `POST /ai/generate-bullets` - Generate bullet points
- `POST /ai/generate-summary` - Generate professional summary
- `POST /ai/generate-cover-letter` - Generate cover letter
- `POST /ai/analyze-skill-gap` - Analyze skill gaps
- `POST /ai/interview-questions` - Generate interview questions

#### Portfolios
- `GET /portfolios` - List portfolios
- `POST /portfolios` - Create portfolio
- `PUT /portfolios/:id` - Update portfolio
- `POST /portfolios/:id/deploy` - Deploy portfolio

### Response Format

```json
{
  "status": "success",
  "data": {
    // Response data
  },
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 100
  }
}
```

---

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | `eyJhbGciOiJIUzI1NiIs...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | `eyJhbGciOiJIUzI1NiIs...` |
| `DJANGO_SECRET_KEY` | Django secret key | `your-64-char-random-string` |
| `DATABASE_URL` | PostgreSQL connection URL | `postgresql://user:pass@host/db` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379/0` |
| `OPENAI_API_KEY` | OpenAI API key | - |
| `ANTHROPIC_API_KEY` | Anthropic API key | - |
| `OLLAMA_BASE_URL` | Ollama server URL | `http://localhost:11434` |
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID | - |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret | - |

---

## Deployment

### Vercel (Frontend)

1. Push to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy

### Railway/Render (Backend)

1. Connect GitHub repository
2. Configure environment variables
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `gunicorn config.wsgi:application`

### Supabase (Database)

1. Create new Supabase project
2. Run migrations from `supabase/migrations/`
3. Configure RLS policies
4. Set up authentication providers

### Docker Production

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy
docker-compose -f docker-compose.prod.yml up -d
```

---

## Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'feat: add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Development Guidelines

- Write tests for new features
- Follow the existing code style
- Update documentation as needed
- Keep commits focused and atomic

### Reporting Issues

- Use GitHub Issues
- Include reproduction steps
- Include environment details
- Attach relevant screenshots

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Support

- **Documentation**: [docs.resumeforge.dev](https://docs.resumeforge.dev)
- **Discord**: [Join our community](https://discord.gg/resumeforge)
- **Email**: support@resumeforge.dev
- **Issues**: [GitHub Issues](https://github.com/yourusername/resumeforge/issues)

---

## Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework
- [Django](https://www.djangoproject.com/) - The web framework
- [Supabase](https://supabase.com/) - Open source Firebase alternative
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [OpenAI](https://openai.com/) - AI capabilities
