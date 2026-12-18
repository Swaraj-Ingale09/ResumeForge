# ResumeForge Architecture Document

## Project Name: ResumeForge
## Tagline: "Your Career Operating System"

> A comprehensive, AI-powered resume builder platform that combines intelligent resume creation, analysis, optimization, and career management into a single ecosystem.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Architecture Overview](#architecture-overview)
3. [Database Schema](#database-schema)
4. [API Endpoints](#api-endpoints)
5. [Feature Architecture](#feature-architecture)
6. [Project Directory Structure](#project-directory-structure)
7. [Design System](#design-system)
8. [Development Phases](#development-phases)

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Next.js 14+ (App Router) | React framework with SSR/SSG, server components |
| Language | TypeScript | Type safety across entire codebase |
| Styling | Tailwind CSS v4 | Utility-first CSS framework |
| UI Components | shadcn/ui | Accessible, customizable component library |
| Backend | Django 5+ with DRF | REST API, business logic, AI orchestration |
| Database | PostgreSQL via Supabase | Relational data, real-time subscriptions |
| Auth | Supabase Auth | Google, GitHub, Email magic link |
| Storage | Supabase Storage | Resume PDFs, portfolio assets, user uploads |
| AI (Dev) | Ollama | Local LLM for development and testing |
| AI (Prod) | OpenAI GPT-4o / Claude | Production-grade AI capabilities |
| PDF Generation | react-pdf / @react-pdf/renderer | Client-side PDF rendering |
| PDF Parsing | pdf-parse, mammoth | PDF and DOCX document parsing |
| GitHub API | Octokit | GitHub repository integration |
| Frontend Deploy | Vercel | Edge functions, automatic deployments |
| Backend Deploy | Railway | Managed Django hosting |

---

## Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Next.js 14 (App Router)                 │   │
│  │        TypeScript + Tailwind + shadcn/ui             │   │
│  │         React Server Components + Client Components  │   │
│  └─────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│                    BFF LAYER (Next.js API Routes)           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │    Authentication proxy │ Request transformation     │   │
│  │    Response caching      │ Server-side operations     │   │
│  │    PDF rendering (SSR)   │ Session management         │   │
│  └─────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│                   DJANGO REST API LAYER                     │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Users │ Resumes │ Analysis │ AI │ Jobs │ Portfolios │   │
│  │  Serializers │ ViewSets │ Permissions │ Throttling  │   │
│  └─────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│                    SERVICE LAYER                             │
│  ┌──────────────────┐  ┌──────────────────────────────┐   │
│  │   AI Service      │  │   Document Parser Service    │   │
│  │   Orchestrator    │  │   (PDF, DOCX, LinkedIn)      │   │
│  └──────────────────┘  └──────────────────────────────┘   │
│  ┌──────────────────┐  ┌──────────────────────────────┐   │
│  │   GitHub API      │  │   PDF Generator Service      │   │
│  │   Integration     │  │   (react-pdf)                │   │
│  └──────────────────┘  └──────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│                   SUPABASE SERVICES                          │
│  ┌──────────┐ ┌────────────┐ ┌─────────┐ ┌────────────┐  │
│  │   Auth    │ │ PostgreSQL │ │ Storage │ │  Realtime   │  │
│  │  (JWT)   │ │  (Data)    │ │ (Files) │ │ (Updates)   │  │
│  └──────────┘ └────────────┘ └─────────┘ └────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                   INFRASTRUCTURE                             │
│  ┌──────────────────┐  ┌──────────────────────────────┐   │
│  │   Vercel (FE)     │  │   Railway (BE)               │   │
│  │   Edge Network     │  │   Docker + PostgreSQL        │   │
│  └──────────────────┘  └──────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

```
User Action → Next.js Client → BFF (API Routes) → Django API
                                                       ↓
                                              AI Service Layer
                                                       ↓
                                              Response + DB Update
                                                       ↓
                                              Supabase Realtime
                                                       ↓
                                              Client UI Update
```

### Authentication Flow

```
┌────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Client │────▶│ Supabase │────▶│  Django  │────▶│ Database │
│        │     │   Auth   │     │   API    │     │          │
└────────┘     └──────────┘     └──────────┘     └──────────┘
     │              │                │                │
     │  1. Login    │                │                │
     │─────────────▶│                │                │
     │              │  2. JWT Token  │                │
     │◀─────────────│                │                │
     │              │                │                │
     │  3. API Call + JWT            │                │
     │─────────────────────────────▶│                │
     │              │                │  4. Validate   │
     │              │                │───────────────▶│
     │              │                │                │
     │              │                │  5. Response   │
     │              │                │◀───────────────│
     │  6. Return   │                │                │
     │◀─────────────────────────────│                │
```

---

## Database Schema

### Entity Relationship Diagram

```
┌──────────────┐       ┌──────────────────┐       ┌──────────────────┐
│    users      │──────<│     resumes       │──────<│ resume_versions  │
│              │       │                  │       │                  │
│ id (uuid PK) │       │ id (uuid PK)     │       │ id (uuid PK)     │
│ email        │       │ user_id (FK)     │       │ resume_id (FK)   │
│ full_name    │       │ title            │       │ version_number   │
│ avatar_url   │       │ template_id      │       │ snapshot (jsonb) │
│ github_user  │       │ theme_config     │       │ created_at       │
│ linkedin_url │       │ personal_info    │       └──────────────────┘
│ subscription │       │ summary          │
│ created_at   │       │ experience[]     │       ┌──────────────────┐
│ updated_at   │       │ education[]      │──────<│    analyses      │
└──────┬───────┘       │ skills           │       │                  │
       │               │ projects[]       │       │ id (uuid PK)     │
       │               │ certifications[] │       │ resume_id (FK)   │
       │               │ languages[]      │       │ ats_score        │
       │               │ is_public        │       │ readability_score│
       │               │ version          │       │ impact_score     │
       │               │ created_at       │       │ recruiter_score  │
       │               │ updated_at       │       │ overall_score    │
       │               └──────────────────┘       │ weak_bullets[]   │
       │                                          │ suggestions[]    │
       │               ┌──────────────────┐       │ created_at       │
       ├──────────────<│ job_descriptions  │       └──────────────────┘
       │               │                  │
       │               │ id (uuid PK)     │       ┌──────────────────┐
       │               │ user_id (FK)     │──────<│ cover_letters    │
       │               │ title            │       │                  │
       │               │ company          │       │ id (uuid PK)     │
       │               │ content          │       │ user_id (FK)     │
       │               │ parsed_keywords[]│       │ resume_id (FK)   │
       │               │ parsed_skills[]  │       │ job_desc_id (FK) │
       │               │ match_percentage │       │ type             │
       │               │ created_at       │       │ content          │
       │               └──────────────────┘       │ created_at       │
       │                                          └──────────────────┘
       │               ┌──────────────────┐
       ├──────────────<│ job_applications  │
       │               │                  │       ┌──────────────────┐
       │               │ id (uuid PK)     │       │ github_repos     │
       │               │ user_id (FK)     │       │                  │
       │               │ resume_id (FK)   │       │ id (uuid PK)     │
       │               │ job_desc_id (FK) │       │ user_id (FK)     │
       │               │ company          │       │ repo_name        │
       │               │ position         │       │ repo_url         │
       │               │ status           │       │ description      │
       │               │ applied_date     │       │ languages (jsonb)│
       │               │ notes            │       │ stars / forks    │
       │               │ created_at       │       │ topics[]         │
       │               │ updated_at       │       │ readme_content   │
       │               └──────────────────┘       │ generated_bullets│
       │                                          │ created_at       │
       │               ┌──────────────────┐       └──────────────────┘
       ├──────────────<│   portfolios      │
       │               │                  │       ┌──────────────────┐
       │               │ id (uuid PK)     │       │skill_gap_analyses│
       │               │ user_id (FK)     │       │                  │
       │               │ resume_id (FK)   │       │ id (uuid PK)     │
       │               │ title            │       │ user_id (FK)     │
       │               │ theme            │       │ target_role      │
       │               │ custom_domain    │       │ current_skills[] │
       │               │ is_deployed      │       │ missing_skills[] │
       │               │ deploy_url       │       │ recommendations[]│
       │               │ sections (jsonb) │       │ created_at       │
       │               │ created_at       │       └──────────────────┘
       │               └──────────────────┘
       │
       │               ┌──────────────────┐
       └──────────────<│interview_sessions │
                       │                  │
                       │ id (uuid PK)     │
                       │ user_id (FK)     │
                       │ resume_id (FK)   │
                       │ session_type     │
                       │ questions[]      │
                       │ responses[]      │
                       │ feedback (jsonb) │
                       │ confidence_score │
                       │ created_at       │
                       └──────────────────┘
```

### Table Definitions

#### `users`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Unique user identifier |
| `email` | `text` | UNIQUE, NOT NULL | User email address |
| `full_name` | `text` | NOT NULL | Full display name |
| `avatar_url` | `text` | NULLABLE | Profile picture URL |
| `github_username` | `text` | NULLABLE | GitHub handle |
| `linkedin_url` | `text` | NULLABLE | LinkedIn profile URL |
| `subscription_tier` | `enum` | DEFAULT 'free' | `free`, `pro`, `enterprise` |
| `created_at` | `timestamptz` | DEFAULT `now()` | Account creation timestamp |
| `updated_at` | `timestamptz` | DEFAULT `now()` | Last profile update |

#### `resumes`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Resume identifier |
| `user_id` | `uuid` | FK → users, NOT NULL | Owner reference |
| `title` | `text` | NOT NULL | Resume title |
| `template_id` | `text` | NOT NULL | Selected template identifier |
| `theme_config` | `jsonb` | DEFAULT `'{}'` | Theme colors, fonts, spacing |
| `personal_info` | `jsonb` | NOT NULL | `{name, email, phone, location, website, linkedin, github}` |
| `summary` | `text` | NULLABLE | Professional summary |
| `experience` | `jsonb[]` | DEFAULT `'{}'` | `[{title, company, location, startDate, endDate, bullets[]}]` |
| `education` | `jsonb[]` | DEFAULT `'{}'` | `[{school, degree, field, startDate, endDate, gpa}]` |
| `skills` | `jsonb` | DEFAULT `'{}'` | `{technical: [], soft: [], languages: [], tools: []}` |
| `projects` | `jsonb[]` | DEFAULT `'{}'` | `[{name, description, techStack[], url, githubUrl, bullets[]}]` |
| `certifications` | `jsonb[]` | DEFAULT `'{}'` | Certification entries |
| `languages` | `jsonb[]` | DEFAULT `'{}'` | Language proficiency entries |
| `is_public` | `boolean` | DEFAULT `false` | Public resume sharing |
| `version` | `integer` | DEFAULT `1` | Current version number |
| `created_at` | `timestamptz` | DEFAULT `now()` | Creation timestamp |
| `updated_at` | `timestamptz` | DEFAULT `now()` | Last update timestamp |

**Indexes:**
```sql
CREATE INDEX idx_resumes_user_id ON resumes(user_id);
CREATE INDEX idx_resumes_created_at ON resumes(created_at DESC);
CREATE INDEX idx_resumes_template_id ON resumes(template_id);
```

#### `resume_versions`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK | Version record identifier |
| `resume_id` | `uuid` | FK → resumes, NOT NULL | Parent resume reference |
| `version_number` | `integer` | NOT NULL | Sequential version number |
| `snapshot` | `jsonb` | NOT NULL | Complete resume state at this version |
| `created_at` | `timestamptz` | DEFAULT `now()` | Version creation timestamp |

#### `analyses`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK | Analysis record identifier |
| `resume_id` | `uuid` | FK → resumes, NOT NULL | Analyzed resume reference |
| `ats_score` | `integer` | CHECK (0-100) | ATS compatibility score |
| `readability_score` | `integer` | CHECK (0-100) | Readability grade score |
| `impact_score` | `integer` | CHECK (0-100) | Impact strength score |
| `recruiter_score` | `integer` | CHECK (0-100) | Recruiter appeal score |
| `overall_score` | `integer` | CHECK (0-100) | Weighted overall score |
| `weak_bullets` | `jsonb[]` | DEFAULT `'{}'` | `[{original, better, best}]` improvement pipeline |
| `suggestions` | `jsonb[]` | DEFAULT `'{}'` | Actionable improvement suggestions |
| `created_at` | `timestamptz` | DEFAULT `now()` | Analysis timestamp |

#### `job_descriptions`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK | JD record identifier |
| `user_id` | `uuid` | FK → users, NOT NULL | Owner reference |
| `title` | `text` | NOT NULL | Job title |
| `company` | `text` | NOT NULL | Company name |
| `content` | `text` | NOT NULL | Full job description text |
| `parsed_keywords` | `text[]` | DEFAULT `'{}'` | Extracted keywords |
| `parsed_skills` | `text[]` | DEFAULT `'{}'` | Identified skills |
| `match_percentage` | `real` | NULLABLE | Resume-JD match score |
| `created_at` | `timestamptz` | DEFAULT `now()` | Creation timestamp |

#### `job_applications`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK | Application record identifier |
| `user_id` | `uuid` | FK → users, NOT NULL | Owner reference |
| `resume_id` | `uuid` | FK → resumes | Resume used for application |
| `job_description_id` | `uuid` | FK → job_descriptions | Associated JD |
| `company` | `text` | NOT NULL | Company name |
| `position` | `text` | NOT NULL | Position title |
| `status` | `enum` | DEFAULT 'applied' | `applied`, `phone_screen`, `interview`, `offer`, `rejected`, `accepted` |
| `applied_date` | `date` | NULLABLE | Application date |
| `notes` | `text` | NULLABLE | User notes |
| `created_at` | `timestamptz` | DEFAULT `now()` | Creation timestamp |
| `updated_at` | `timestamptz` | DEFAULT `now()` | Last update timestamp |

#### `cover_letters`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK | Cover letter identifier |
| `user_id` | `uuid` | FK → users, NOT NULL | Owner reference |
| `resume_id` | `uuid` | FK → resumes | Associated resume |
| `job_description_id` | `uuid` | FK → job_descriptions, NULLABLE | Target JD |
| `type` | `enum` | NOT NULL | `internship`, `fresher`, `experienced`, `referral` |
| `content` | `text` | NOT NULL | Generated cover letter text |
| `created_at` | `timestamptz` | DEFAULT `now()` | Creation timestamp |

#### `github_repos`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK | Repository record identifier |
| `user_id` | `uuid` | FK → users, NOT NULL | Owner reference |
| `repo_name` | `text` | NOT NULL | Repository name |
| `repo_url` | `text` | NOT NULL | GitHub repository URL |
| `description` | `text` | NULLABLE | Repository description |
| `languages` | `jsonb` | DEFAULT `'{}'` | Language breakdown with percentages |
| `stars` | `integer` | DEFAULT `0` | Star count |
| `forks` | `integer` | DEFAULT `0` | Fork count |
| `topics` | `text[]` | DEFAULT `'{}'` | Repository topics/tags |
| `readme_content` | `text` | NULLABLE | README.md content |
| `generated_bullets` | `text[]` | DEFAULT `'{}'` | AI-generated resume bullets |
| `created_at` | `timestamptz` | DEFAULT `now()` | Sync timestamp |

#### `portfolios`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK | Portfolio identifier |
| `user_id` | `uuid` | FK → users, NOT NULL | Owner reference |
| `resume_id` | `uuid` | FK → resumes | Source resume |
| `title` | `text` | NOT NULL | Portfolio title |
| `theme` | `text` | DEFAULT 'default' | Selected theme |
| `custom_domain` | `text` | NULLABLE | Custom domain mapping |
| `is_deployed` | `boolean` | DEFAULT `false` | Deployment status |
| `deploy_url` | `text` | NULLABLE | Live deployment URL |
| `sections` | `jsonb` | DEFAULT `'{}'` | Portfolio section configuration |
| `created_at` | `timestamptz` | DEFAULT `now()` | Creation timestamp |

#### `skill_gap_analyses`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK | Analysis identifier |
| `user_id` | `uuid` | FK → users, NOT NULL | Owner reference |
| `target_role` | `text` | NOT NULL | Desired position |
| `current_skills` | `text[]` | NOT NULL | Existing skills |
| `missing_skills` | `text[]` | NOT NULL | Identified skill gaps |
| `recommendations` | `jsonb[]` | NOT NULL | `[{skill, courses[], videos[], projectIdeas[], estimatedTime}]` |
| `created_at` | `timestamptz` | DEFAULT `now()` | Analysis timestamp |

#### `interview_sessions`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK | Session identifier |
| `user_id` | `uuid` | FK → users, NOT NULL | Owner reference |
| `resume_id` | `uuid` | FK → resumes | Resume context |
| `session_type` | `enum` | NOT NULL | `text`, `voice`, `webcam` |
| `questions` | `jsonb[]` | NOT NULL | Interview questions |
| `responses` | `jsonb[]` | DEFAULT `'{}'` | User responses |
| `feedback` | `jsonb` | NULLABLE | AI evaluation feedback |
| `confidence_score` | `integer` | CHECK (0-100) | Confidence metric |
| `created_at` | `timestamptz` | DEFAULT `now()` | Session timestamp |

### Row Level Security (RLS) Policies

```sql
-- Users can only access their own data
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own resumes" ON resumes
  FOR ALL USING (auth.uid() = user_id);

ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own analyses" ON analyses
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM resumes WHERE resumes.id = analyses.resume_id AND resumes.user_id = auth.uid())
  );

-- Public resumes are viewable by anyone
CREATE POLICY "Public resumes viewable" ON resumes
  FOR SELECT USING (is_public = true);
```

---

## API Endpoints

### Django Backend URL Structure

```
/api/v1/
├── auth/                              # Authentication
│   ├── register/                      # POST - Create account
│   ├── login/                         # POST - Email/password login
│   ├── logout/                        # POST - Invalidate session
│   └── refresh/                       # POST - Refresh JWT token
│
├── users/                             # User management
│   ├── me/                            # GET/PATCH - Current user profile
│   └── {id}/                          # GET - User public profile
│
├── resumes/                           # Resume CRUD
│   ├── create/                        # POST - Create new resume
│   ├── list/                          # GET - List user's resumes
│   ├── {id}/                          # GET/PATCH/DELETE - Resume operations
│   ├── {id}/duplicate/                # POST - Clone resume
│   ├── {id}/versions/                 # GET - Version history
│   └── {id}/export/                   # POST - Export as PDF/DOCX
│
├── analyze/                           # AI Analysis
│   ├── resume/{id}/                   # POST - Full resume analysis
│   ├── job-description/{id}/          # POST - JD analysis
│   └── compare/                       # POST - Resume vs JD comparison
│
├── ai/                                # AI Features
│   ├── generate-summary/              # POST - AI professional summary
│   ├── generate-bullets/              # POST - Experience bullet points
│   ├── optimize-for-job/              # POST - Optimize resume for JD
│   ├── generate-cover-letter/         # POST - Cover letter generation
│   ├── skill-gap-analysis/            # POST - Skill gap identification
│   ├── achievement-generator/         # POST - Quantify achievements
│   ├── project-ideas/                 # POST - Project suggestions
│   ├── interview-questions/           # POST - Generate interview Qs
│   ├── interview-evaluate/            # POST - Evaluate interview response
│   └── career-roadmap/                # POST - Career path planning
│
├── github/                            # GitHub Integration
│   ├── connect/                       # POST - OAuth connection
│   ├── repos/                         # GET - List connected repos
│   ├── analyze/{repo_id}/             # POST - Deep repo analysis
│   └── generate-bullets/              # POST - Auto-generate bullets
│
├── linkedin/                          # LinkedIn Import
│   ├── import/                        # POST - Import profile data
│   └── analyze/                       # POST - Profile analysis
│
├── jobs/                              # Job Tracker
│   ├── applications/                  # GET/POST - List/Create applications
│   ├── {id}/                          # GET/PATCH/DELETE - Application ops
│   └── {id}/status/                   # PATCH - Update application status
│
├── portfolios/                        # Portfolio Builder
│   ├── create/                        # POST - Create portfolio
│   ├── {id}/                          # GET/PATCH/DELETE - Portfolio ops
│   ├── {id}/deploy/                   # POST - Deploy to hosting
│   └── themes/                        # GET - Available themes
│
├── templates/                         # Resume Templates
│   ├── list/                          # GET - Available templates
│   └── {id}/                          # GET - Template details
│
└── pdf/                               # PDF Operations
    ├── parse/                         # POST - Extract text from PDF
    └── generate/                      # POST - Generate PDF from data
```

### Request/Response Examples

#### POST `/api/v1/ai/generate-bullets`

**Request:**
```json
{
  "job_title": "Senior Software Engineer",
  "company": "Google",
  "responsibilities": [
    "Led microservices migration for payment processing system",
    "Managed team of 5 engineers"
  ],
  "context": "E-commerce platform, 10M+ users",
  "tone": "impact-focused"
}
```

**Response:**
```json
{
  "bullets": [
    "Architected and led migration of monolithic payment system to microservices architecture, reducing processing latency by 40% and handling 10M+ daily transactions",
    "Managed and mentored a cross-functional team of 5 engineers, achieving 99.99% uptime SLA across all payment endpoints",
    "Designed event-driven architecture using Kafka and Redis, processing $50M+ in monthly transactions with zero data loss"
  ],
  "suggestions": [
    "Add specific metrics for revenue impact",
    "Include technology stack details for ATS optimization"
  ]
}
```

#### POST `/api/v1/analyze/resume/{id}/`

**Response:**
```json
{
  "ats_score": 82,
  "readability_score": 75,
  "impact_score": 68,
  "recruiter_score": 71,
  "overall_score": 74,
  "weak_bullets": [
    {
      "original": "Responsible for managing the team",
      "better": "Led a cross-functional team of 8 engineers",
      "best": "Spearheaded a high-performing team of 8 engineers, driving 35% improvement in sprint velocity and reducing bug backlog by 60%"
    }
  ],
  "suggestions": [
    {
      "section": "experience",
      "type": "quantification",
      "message": "Add metrics to 3 experience bullet points to increase impact score by ~15 points"
    },
    {
      "section": "skills",
      "type": "relevance",
      "message": "Consider adding 'Kubernetes' and 'Terraform' based on your experience level"
    }
  ]
}
```

---

## Feature Architecture

### 1. AI Resume Builder

The core feature providing a multi-step wizard for resume creation with real-time preview and AI assistance.

**Components:**
```
resume/
├── builder/
│   ├── page.tsx                    # Main builder page
│   ├── ResumeWizard.tsx            # Multi-step wizard container
│   ├── steps/
│   │   ├── PersonalInfoStep.tsx    # Contact details, links
│   │   ├── SummaryStep.tsx         # Professional summary (AI-assisted)
│   │   ├── ExperienceStep.tsx      # Work experience (AI bullets)
│   │   ├── EducationStep.tsx       # Education entries
│   │   ├── SkillsStep.tsx          # Skills categorization
│   │   ├── ProjectsStep.tsx        # Project showcase
│   │   ├── CertificationsStep.tsx  # Certifications & awards
│   │   ├── LanguagesStep.tsx       # Language proficiency
│   │   └── TemplateStep.tsx        # Template & theme selection
│   ├── preview/
│   │   ├── LivePreview.tsx         # Real-time PDF preview
│   │   ├── PreviewPanel.tsx        # Side-by-side preview
│   │   └── MobilePreview.tsx       # Mobile viewport preview
│   ├── import/
│   │   ├── PDFImport.tsx           # Upload & parse PDF
│   │   ├── DOCXImport.tsx          # Upload & parse DOCX
│   │   ├── LinkedInImport.tsx      # LinkedIn profile import
│   │   └── GitHubImport.tsx        # GitHub project import
│   └── templates/
│       ├── TemplateGallery.tsx     # Template selection grid
│       ├── TemplateCard.tsx        # Template preview card
│       └── ThemeSwitcher.tsx       # Live theme customization
```

**State Management (Zustand):**
```typescript
interface ResumeStore {
  currentStep: number;
  resume: ResumeData;
  selectedTemplate: string;
  themeConfig: ThemeConfig;
  isDirty: boolean;
  
  // Actions
  setStep: (step: number) => void;
  updateSection: (section: string, data: any) => void;
  setTemplate: (templateId: string) => void;
  setTheme: (theme: ThemeConfig) => void;
  saveResume: () => Promise<void>;
  loadResume: (id: string) => Promise<void>;
}
```

**Key Features:**
- Multi-step wizard with progress indicator
- Real-time preview using react-pdf renderer
- AI-assisted content generation at each step
- PDF/DOCX upload with intelligent field extraction
- LinkedIn profile import via OAuth
- GitHub project import with bullet generation
- ATS-optimized template system
- Live theme switcher with instant preview
- Auto-save with debounced persistence

---

### 2. AI Resume Analyzer

Multi-dimensional scoring system with actionable improvement pipeline.

**Components:**
```
analysis/
├── ResumeAnalyzer.tsx              # Main analysis orchestrator
├── ScoreDashboard.tsx              # Visual score display
├── ScoreCard.tsx                   # Individual score card
├── ScoreRing.tsx                   # Circular score visualization
├── WeakBulletsPipeline.tsx         # Weak → Better → Best
├── BulletImprovement.tsx           # Single bullet comparison
├── SectionAnalysis.tsx             # Section-by-section breakdown
├── SuggestionList.tsx              # Actionable suggestions
├── KeywordCloud.tsx                # Keyword density visualization
└── ATSSimulator.tsx                # ATS parsing simulation
```

**Analysis Pipeline:**
```
Resume Input → Preprocessing → AI Analysis → Score Calculation
                                                    ↓
                              ┌─────────────────────┼─────────────────────┐
                              ↓                     ↓                     ↓
                        ATS Score            Readability Score       Impact Score
                     (format, keywords)    (clarity, grammar)    (achievements, metrics)
                              ↓                     ↓                     ↓
                              └─────────────────────┼─────────────────────┘
                                                    ↓
                                            Recruiter Score
                                          (holistic evaluation)
                                                    ↓
                                            Overall Score
                                          (weighted composite)
                                                    ↓
                                          Weak Bullets Pipeline
                                        (original → improved → optimized)
```

**Scoring Dimensions:**

| Dimension | Weight | Factors |
|-----------|--------|---------|
| ATS Score | 30% | Keywords, formatting, section headers, file type |
| Readability | 25% | Grammar, sentence structure, jargon level |
| Impact | 25% | Quantification, action verbs, achievement focus |
| Recruiter | 20% | Holistic appeal, relevance, professionalism |

---

### 3. JD Optimizer

Smart job description analysis with one-click resume optimization.

**Components:**
```
jd-optimizer/
├── JDInput.tsx                     # Paste/upload JD
├── JDAnalyzer.tsx                  # JD analysis display
├── KeywordExtractor.tsx            # Extracted keywords list
├── SkillMatchMatrix.tsx            # Skills comparison matrix
├── MatchPercentage.tsx             # Match score visualization
├── OptimizationPanel.tsx           # One-click optimization
├── MissingSkillsAlert.tsx          # Missing skills warning
└── OptimizedPreview.tsx            # Optimized resume preview
```

**Processing Flow:**
```
JD Input → NLP Keyword Extraction → Skill Classification
                                           ↓
                              Match Against Resume
                                           ↓
                    ┌──────────────────────┴──────────────────────┐
                    ↓                                              ↓
              Matched Skills                                  Missing Skills
              (highlighted in resume)                    (recommendations)
                    ↓                                              ↓
              Match Percentage                              Suggestions
                    ↓                                              ↓
              One-Click Optimization → Updated Resume Preview
```

**Key Features:**
- Smart keyword extraction using NLP
- Skills categorization (required vs. preferred)
- Missing skills identification with severity levels
- One-click resume optimization for target JD
- Match percentage with improvement suggestions
- Keyword density analysis

---

### 4. Cover Letter Generator

Type-specific cover letter generation with personalized AI content.

**Components:**
```
cover-letter/
├── CoverLetterPage.tsx             # Main page
├── CoverLetterForm.tsx             # Generation form
├── TypeSelector.tsx                # Letter type selection
├── CoverLetterPreview.tsx          # Live preview
├── ToneSelector.tsx                # Tone customization
├── CoverLetterHistory.tsx          # Past generated letters
└── ExportOptions.tsx               # PDF/TXT export
```

**Cover Letter Types:**

| Type | Target Audience | Key Elements |
|------|----------------|--------------|
| `internship` | Students/grads | Learning enthusiasm, academic projects, growth mindset |
| `fresher` | Recent graduates | Education, projects, transferable skills, passion |
| `experienced` | Professionals | Achievements, leadership, industry expertise, results |
| `referral` | Referred candidates | Referrer mention, company knowledge, cultural fit |

**Generation Pipeline:**
```
User Input (type, JD, resume) → Context Assembly → AI Prompt → Generated Letter
                                                                    ↓
                                                          Tone Matching
                                                         (resume consistency)
                                                                    ↓
                                                          Edit & Refine
                                                                    ↓
                                                          Export (PDF/TXT)
```

---

### 5. GitHub Intelligence Engine

Deep repository analysis with auto-generated resume content.

**Components:**
```
github/
├── GitHubConnect.tsx               # OAuth connection
├── RepoList.tsx                    # Connected repositories
├── RepoCard.tsx                    # Repository summary card
├── RepoAnalyzer.tsx                # Deep analysis view
├── LanguageBreakdown.tsx           # Language distribution chart
├── ContributionHeatmap.tsx         # GitHub-style heatmap
├── GeneratedBullets.tsx            # AI-generated resume bullets
├── BulletSelector.tsx              # Select bullets for resume
└── TechStackExtractor.tsx          # Extracted technologies
```

**Analysis Pipeline:**
```
GitHub OAuth → Fetch Repos → For Each Repo:
                                   ↓
                    ┌──────────────┼──────────────┐
                    ↓              ↓              ↓
              README Parse   Language Stats  Topic Extraction
                    ↓              ↓              ↓
                    └──────────────┼──────────────┘
                                   ↓
                          AI Bullet Generation
                          (project descriptions → resume bullets)
                                   ↓
                          Tech Stack Aggregation
                                   ↓
                          Portfolio Auto-generation
```

**Data Collected per Repo:**
- Name, description, URL
- Primary language & language percentages
- Star/fork counts
- Topics/tags
- README content (for context)
- Contribution patterns (if accessible)

---

### 6. Skill Gap Engine

Career development planning with learning recommendations.

**Components:**
```
skill-gap/
├── SkillGapPage.tsx                # Main page
├── TargetRoleInput.tsx             # Target role selection
├── CurrentSkillsAssessment.tsx     # Skills inventory
├── GapVisualization.tsx            # Visual gap display
├── RecommendationCards.tsx         # Learning recommendations
├── CourseRecommendations.tsx       # Course suggestions
├── ProjectIdeas.tsx                # Practice project ideas
├── LearningTimeline.tsx            # Estimated learning path
└── ProgressTracker.tsx             # Track completed learning
```

**Analysis Process:**
```
Target Role → Industry Skill Requirements (AI Knowledge Base)
                         ↓
Current Skills Assessment (Resume + Self-assessment)
                         ↓
              Gap Identification
                         ↓
    ┌────────────────────┼────────────────────┐
    ↓                    ↓                    ↓
Missing Skills    Partially Known    Already Mastered
    ↓                    ↓                    ↓
Recommendations   Refinement Plans   Maintain/Showcase
    ↓
┌───┼───┬───┐
↓   ↓   ↓   ↓
Courses Videos Projects Estimated Time
```

**Recommendation Format:**
```json
{
  "skill": "Kubernetes",
  "currentLevel": "beginner",
  "targetLevel": "intermediate",
  "courses": [
    {"title": "Kubernetes Fundamentals", "platform": "Coursera", "duration": "20 hours"},
    {"title": "K8s in Practice", "platform": "Udemy", "duration": "15 hours"}
  ],
  "videos": [
    {"title": "Kubernetes Explained", "channel": "TechWorld with Nana", "duration": "1 hour"}
  ],
  "projectIdeas": [
    "Deploy a microservices app to local K8s cluster",
    "Set up CI/CD pipeline with GitHub Actions + K8s"
  ],
  "estimatedTime": "4-6 weeks"
}
```

---

### 7. Portfolio Builder

Automated portfolio generation from resume and GitHub data.

**Components:**
```
portfolio/
├── PortfolioPage.tsx                # Main builder page
├── PortfolioEditor.tsx              # Section editor
├── SectionManager.tsx               # Add/remove/reorder sections
├── ThemeSelector.tsx                # Portfolio theme picker
├── SectionEditor.tsx                # Individual section editor
├── PreviewPanel.tsx                 # Live preview
├── DeployManager.tsx                # Deployment controls
├── DomainSettings.tsx               # Custom domain config
└── PortfolioAnalytics.tsx           # Visitor analytics
```

**Auto-generation Pipeline:**
```
Resume Data + GitHub Repos → Section Assembly
                                      ↓
                    ┌─────────────────┼─────────────────┐
                    ↓                 ↓                 ↓
              Hero Section      Projects Section   Skills Section
              (from personal    (from repos +      (from resume
               info + summary)   AI descriptions)   skills data)
                    ↓                 ↓                 ↓
                    └─────────────────┼─────────────────┘
                                      ↓
                              Theme Application
                                      ↓
                              Custom Content Edit
                                      ↓
                              Deploy (Vercel/Netlify)
                                      ↓
                              Custom Domain Mapping
```

**Portfolio Sections:**
- Hero / About Me
- Experience Timeline
- Projects Showcase
- Skills Matrix
- Education & Certifications
- Blog / Articles (optional)
- Contact Form
- Testimonials (optional)

---

### 8. ATS Simulator

Real ATS parsing simulation with visual feedback.

**Components:**
```
ats-simulator/
├── ATSSimulatorPage.tsx            # Main page
├── ResumeUploader.tsx              # Upload resume for simulation
├── ParserSelector.tsx              # Choose ATS type simulation
├── ParsingVisualization.tsx        # Step-by-step parsing view
├── ExtractedData.tsx               # Extracted information display
├── KeywordHighlighter.tsx          # Keyword detection visualization
├── FormatWarnings.tsx              # Format compatibility issues
├── SectionDetection.tsx            # Section identification results
└── OptimizationTips.tsx            # Format improvement suggestions
```

**Simulation Process:**
```
Resume Upload → Format Detection → Text Extraction
                                         ↓
                    ┌────────────────────┼────────────────────┐
                    ↓                    ↓                    ↓
              Section Detection    Keyword Extraction    Format Analysis
              (identify headers)   (NLP processing)     (parsing issues)
                    ↓                    ↓                    ↓
                    └────────────────────┼────────────────────┘
                                         ↓
                               ATS Score Simulation
                                         ↓
                               Visual Feedback Report
                                         ↓
                               Optimization Recommendations
```

**ATS Checks Performed:**
- Header detection (Experience, Education, Skills, etc.)
- Contact information extraction
- Date format parsing
- Keyword density and placement
- Table/graphic detection warnings
- Font and encoding compatibility
- File format compatibility

---

## Project Directory Structure

```
resumeforge/
├── frontend/                              # Next.js Frontend Application
│   ├── src/
│   │   ├── app/                           # App Router Pages
│   │   │   ├── (auth)/                    # Authentication Routes
│   │   │   │   ├── login/page.tsx
│   │   │   │   ├── register/page.tsx
│   │   │   │   ├── forgot-password/page.tsx
│   │   │   │   └── layout.tsx
│   │   │   ├── (dashboard)/               # Dashboard Routes (protected)
│   │   │   │   ├── page.tsx               # Dashboard home
│   │   │   │   ├── resumes/page.tsx       # Resume list
│   │   │   │   ├── settings/page.tsx      # User settings
│   │   │   │   └── layout.tsx
│   │   │   ├── resume/                    # Resume Builder
│   │   │   │   ├── new/page.tsx           # Create new resume
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── page.tsx           # View resume
│   │   │   │   │   ├── edit/page.tsx      # Edit resume (builder)
│   │   │   │   │   ├── analysis/page.tsx  # Analysis view
│   │   │   │   │   └── versions/page.tsx  # Version history
│   │   │   │   └── import/page.tsx        # Import resume
│   │   │   ├── analyze/                   # Analysis Pages
│   │   │   │   ├── page.tsx               # Analysis dashboard
│   │   │   │   └── [id]/page.tsx          # Specific analysis
│   │   │   ├── jobs/                      # Job Tracker
│   │   │   │   ├── page.tsx               # Applications list
│   │   │   │   ├── new/page.tsx           # Add application
│   │   │   │   └── [id]/page.tsx          # Application detail
│   │   │   ├── portfolio/                 # Portfolio Builder
│   │   │   │   ├── page.tsx               # Portfolio list
│   │   │   │   ├── new/page.tsx           # Create portfolio
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx           # View portfolio
│   │   │   │       ├── edit/page.tsx      # Edit portfolio
│   │   │   │       └── deploy/page.tsx    # Deployment settings
│   │   │   ├── cover-letter/              # Cover Letter Generator
│   │   │   │   ├── page.tsx               # Generator page
│   │   │   │   └── [id]/page.tsx          # Generated letter
│   │   │   ├── skill-gap/                 # Skill Gap Analysis
│   │   │   │   └── page.tsx               # Analysis page
│   │   │   ├── interview/                 # Interview Coach
│   │   │   │   ├── page.tsx               # Session list
│   │   │   │   ├── new/page.tsx           # New session
│   │   │   │   └── [id]/page.tsx          # Active session
│   │   │   ├── templates/                 # Template Gallery
│   │   │   │   └── page.tsx               # Browse templates
│   │   │   ├── pricing/                   # Pricing Page
│   │   │   │   └── page.tsx
│   │   │   ├── about/                     # About Page
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx                 # Root layout
│   │   │   ├── page.tsx                   # Landing page
│   │   │   └── globals.css
│   │   ├── components/                    # Reusable Components
│   │   │   ├── ui/                        # shadcn/ui Components
│   │   │   │   ├── button.tsx
│   │   │   │   ├── card.tsx
│   │   │   │   ├── dialog.tsx
│   │   │   │   ├── dropdown-menu.tsx
│   │   │   │   ├── form.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   ├── select.tsx
│   │   │   │   ├── separator.tsx
│   │   │   │   ├── sheet.tsx
│   │   │   │   ├── skeleton.tsx
│   │   │   │   ├── sonner.tsx
│   │   │   │   ├── tabs.tsx
│   │   │   │   ├── textarea.tsx
│   │   │   │   ├── toast.tsx
│   │   │   │   └── tooltip.tsx
│   │   │   ├── resume/                    # Resume-Specific Components
│   │   │   │   ├── ResumeCard.tsx
│   │   │   │   ├── ResumePreview.tsx
│   │   │   │   ├── ResumeEditor.tsx
│   │   │   │   ├── SectionEditor.tsx
│   │   │   │   ├── ExperienceForm.tsx
│   │   │   │   ├── EducationForm.tsx
│   │   │   │   ├── SkillsInput.tsx
│   │   │   │   ├── ProjectForm.tsx
│   │   │   │   ├── SummaryEditor.tsx
│   │   │   │   └── TemplateSelector.tsx
│   │   │   ├── analysis/                  # Analysis Components
│   │   │   │   ├── ScoreCard.tsx
│   │   │   │   ├── ScoreRing.tsx
│   │   │   │   ├── BulletImprovement.tsx
│   │   │   │   ├── SuggestionList.tsx
│   │   │   │   └── KeywordCloud.tsx
│   │   │   ├── editor/                    # Editor Components
│   │   │   │   ├── RichTextEditor.tsx
│   │   │   │   ├── DragDropList.tsx
│   │   │   │   ├── DatePicker.tsx
│   │   │   │   └── SkillsTagInput.tsx
│   │   │   └── layout/                    # Layout Components
│   │   │       ├── Navbar.tsx
│   │   │       ├── Sidebar.tsx
│   │   │       ├── Footer.tsx
│   │   │       ├── DashboardLayout.tsx
│   │   │       └── AuthLayout.tsx
│   │   ├── lib/                           # Utilities
│   │   │   ├── api.ts                     # API client (axios/fetch)
│   │   │   ├── utils.ts                   # General utilities
│   │   │   ├── constants.ts               # App constants
│   │   │   ├── validations.ts             # Zod schemas
│   │   │   └── supabase.ts                # Supabase client
│   │   ├── hooks/                         # Custom React Hooks
│   │   │   ├── useResume.ts
│   │   │   ├── useAnalysis.ts
│   │   │   ├── useAI.ts
│   │   │   ├── useGitHub.ts
│   │   │   └── useLocalStorage.ts
│   │   ├── stores/                        # Zustand State Stores
│   │   │   ├── resumeStore.ts
│   │   │   ├── analysisStore.ts
│   │   │   ├── uiStore.ts
│   │   │   └── authStore.ts
│   │   └── types/                         # TypeScript Types
│   │       ├── resume.ts
│   │       ├── analysis.ts
│   │       ├── job.ts
│   │       ├── user.ts
│   │       └── api.ts
│   ├── public/                            # Static Assets
│   │   ├── images/
│   │   ├── icons/
│   │   └── fonts/
│   ├── tailwind.config.ts                 # Tailwind Configuration
│   ├── next.config.js                     # Next.js Configuration
│   ├── tsconfig.json                      # TypeScript Configuration
│   ├── components.json                    # shadcn/ui Configuration
│   └── package.json
│
├── backend/                               # Django Backend Application
│   ├── config/                            # Django Configuration
│   │   ├── settings/
│   │   │   ├── base.py                    # Base settings
│   │   │   ├── development.py             # Dev settings
│   │   │   └── production.py              # Prod settings
│   │   ├── urls.py                        # URL configuration
│   │   ├── wsgi.py                        # WSGI entry point
│   │   └── asgi.py                        # ASGI entry point
│   ├── apps/                              # Django Apps
│   │   ├── users/                         # User Management
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   ├── permissions.py
│   │   │   └── tests.py
│   │   ├── resumes/                       # Resume CRUD
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   ├── filters.py
│   │   │   └── tests.py
│   │   ├── analysis/                      # AI Analysis
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── scoring.py
│   │   │   └── tests.py
│   │   ├── ai_services/                   # AI Integration Layer
│   │   │   ├── services.py
│   │   │   ├── prompts/
│   │   │   │   ├── resume_analysis.py
│   │   │   │   ├── bullet_generation.py
│   │   │   │   ├── cover_letter.py
│   │   │   │   ├── interview.py
│   │   │   │   ├── skill_gap.py
│   │   │   │   └── career_roadmap.py
│   │   │   └── utils.py
│   │   ├── github/                        # GitHub Integration
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── services.py
│   │   │   └── tests.py
│   │   ├── linkedin/                      # LinkedIn Import
│   │   │   ├── models.py
│   │   │   ├── views.py
│   │   │   ├── parser.py
│   │   │   └── tests.py
│   │   ├── jobs/                          # Job Tracker
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   └── tests.py
│   │   ├── portfolios/                    # Portfolio Builder
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── deploy.py
│   │   │   └── tests.py
│   │   ├── interviews/                    # Interview Coach
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   └── tests.py
│   │   └── pdf/                           # PDF Operations
│   │       ├── views.py
│   │       ├── parser.py
│   │       ├── generator.py
│   │       └── tests.py
│   ├── ai/                                # AI Service Layer
│   │   ├── providers/
│   │   │   ├── base.py                    # Abstract AI provider
│   │   │   ├── ollama.py                  # Local LLM (dev)
│   │   │   ├── openai_provider.py         # OpenAI GPT-4o
│   │   │   └── claude_provider.py         # Anthropic Claude
│   │   ├── prompts/                       # Prompt Templates
│   │   │   ├── resume_analysis.py
│   │   │   ├── bullet_generation.py
│   │   │   ├── cover_letter.py
│   │   │   ├── interview.py
│   │   │   ├── skill_gap.py
│   │   │   └── career_roadmap.py
│   │   └── services.py                    # AI Service Orchestrator
│   ├── parsers/                           # Document Parsers
│   │   ├── pdf_parser.py                  # PDF text extraction
│   │   ├── docx_parser.py                 # DOCX parsing (mammoth)
│   │   ├── linkedin_parser.py             # LinkedIn data parsing
│   │   └── github_parser.py               # GitHub data parsing
│   ├── templates/                         # PDF Templates
│   │   ├── classic/
│   │   ├── modern/
│   │   ├── minimal/
│   │   └── creative/
│   ├── requirements.txt                   # Python Dependencies
│   ├── Pipfile
│   └── manage.py
│
├── supabase/                              # Supabase Configuration
│   ├── migrations/                        # Database Migrations
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_rls_policies.sql
│   │   └── 003_indexes.sql
│   ├── seed.sql                           # Seed Data
│   └── config.toml                        # Supabase Config
│
├── docs/                                  # Documentation
│   ├── api.md                             # API Documentation
│   ├── deployment.md                      # Deployment Guide
│   ├── contributing.md                    # Contribution Guidelines
│   └── DESIGN.md                          # Design Specifications
│
├── docker-compose.yml                     # Docker Compose (dev)
├── docker-compose.prod.yml                # Docker Compose (prod)
├── .env.example                           # Environment Variables Template
├── .gitignore
├── LICENSE
└── README.md
```

---

## Design System

Based on the DESIGN.md Figma analysis, ResumeForge follows a distinctive editorial design language.

### Color Palette

| Role | Color | Hex | Usage |
|------|-------|-----|-------|
| **Primary** | Black | `#000000` | Text, backgrounds, borders |
| **Background** | White | `#FFFFFF` | Page backgrounds, cards |
| **Accent: Lime** | Lime | `#D4E157` | CTAs, highlights, badges |
| **Accent: Lilac** | Lilac | `#CE93D8` | Premium features, tags |
| **Accent: Cream** | Cream | `#FFF8E1` | Backgrounds, subtle fills |
| **Accent: Mint** | Mint | `#80CBC4` | Success states, positive |
| **Accent: Pink** | Pink | `#F48FB1` | Alerts, attention |
| **Accent: Coral** | Coral | `#FF8A65` | Warnings, deadlines |
| **Accent: Navy** | Navy | `#1A237E` | Professional elements |

### Typography

| Element | Font | Weight | Size |
|---------|------|--------|------|
| Display (Hero) | Inter | 800 (ExtraBold) | 48-72px |
| Heading 1 | Inter | 700 (Bold) | 32-40px |
| Heading 2 | Inter | 700 (Bold) | 24-32px |
| Heading 3 | Inter | 600 (SemiBold) | 20-24px |
| Body | Inter | 400 (Regular) | 14-16px |
| Small/Caption | Inter | 400 (Regular) | 12-14px |
| Code/Mono | JetBrains Mono | 400 (Regular) | 14px |

### Component Styles

**Buttons:**
- All buttons use **pill-shaped** border radius (`rounded-full`)
- Primary: Black background, white text
- Secondary: White background, black border, black text
- Accent: Lime background, black text
- Ghost: Transparent background, black text, hover: cream

**Cards:**
- White background with subtle shadow
- Optional color-block accent (top border or side stripe)
- Clean, minimal borders

**Sections:**
- Color-block sections for feature highlights
- Alternating backgrounds (white/cream/lavender)
- Tight, editorial spacing

### Tailwind CSS v4 Configuration

```css
/* @theme directive in globals.css */
@theme {
  --color-primary: #000000;
  --color-background: #FFFFFF;
  --color-lime: #D4E157;
  --color-lilac: #CE93D8;
  --color-cream: #FFF8E1;
  --color-mint: #80CBC4;
  --color-pink: #F48FB1;
  --color-coral: #FF8A65;
  --color-navy: #1A237E;
  
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```

---

## Development Phases

### Phase 1: Core MVP (Weeks 1-4)

**Objective:** Launch functional resume builder with authentication and basic analysis.

| Week | Deliverables |
|------|-------------|
| 1 | Project setup (Next.js + Django + Supabase), Auth system (Google, GitHub, Email), Database schema + migrations |
| 2 | Resume Builder (create, edit, delete), Multi-step wizard UI, Real-time preview component |
| 3 | Template system (3 ATS templates), PDF export (react-pdf), Resume Analyzer (basic scoring) |
| 4 | PDF/DOCX import with parsing, User settings, Landing page, Error handling + validation |

**Key Metrics:**
- Auth flow working end-to-end
- Resume create/edit/delete functional
- PDF export producing valid files
- Basic analysis scoring operational

---

### Phase 2: Intelligence (Weeks 5-8)

**Objective:** Integrate AI features for content generation and optimization.

| Week | Deliverables |
|------|-------------|
| 5 | AI service layer (Ollama dev → OpenAI prod), AI Summary generation, AI Bullet point generation |
| 6 | JD Optimizer (keyword extraction, matching), Cover Letter Generator (4 types) |
| 7 | GitHub Integration (OAuth, repo analysis, bullet generation), Achievement quantifier |
| 8 | Skill Gap Engine, AI Resume Analyzer (full scoring), Resume version management |

**Key Metrics:**
- AI-generated content indistinguishable from manual writing
- JD matching accuracy >85%
- GitHub bullet generation working for public repos

---

### Phase 3: Advanced Features (Weeks 9-12)

**Objective:** Build portfolio builder, LinkedIn integration, and ATS simulator.

| Week | Deliverables |
|------|-------------|
| 9 | Portfolio Builder (section editor, theme selection), Auto-generation from resume + GitHub |
| 10 | Portfolio deployment (Vercel/Netlify integration), Custom domain support |
| 11 | LinkedIn Profile Import, LinkedIn Optimizer, ATS Simulator (parsing visualization) |
| 12 | Interview Coach (text mode), Question generation, Response evaluation |

**Key Metrics:**
- Portfolio deployable in <30 seconds
- LinkedIn import extracting 90%+ of profile data
- ATS simulation matching real ATS behavior

---

### Phase 4: Career Platform (Weeks 13-16)

**Objective:** Complete the career management ecosystem.

| Week | Deliverables |
|------|-------------|
| 13 | Job Tracker (applications, status tracking), Kanban board view, Pipeline analytics |
| 14 | Career Roadmap generator, Achievement Generator, Resume Roast (peer feedback) |
| 15 | Resume Battle (competitive scoring), Resume Version Manager (diff view) |
| 16 | Interview Coach (voice mode), Confidence scoring, Performance analytics dashboard |

**Key Metrics:**
- Job tracker replacing separate spreadsheet tools
- Career roadmap providing actionable 6-month plans
- Interview coach providing real-time feedback

---

### Phase 5: Viral & Enterprise (Weeks 17-20)

**Objective:** Build viral loops and enterprise features for growth.

| Week | Deliverables |
|------|-------------|
| 17 | Resume Roast social features, Shareable analysis reports, Referral system |
| 18 | Recruiter Dashboard, Candidate search, Resume scoring for recruiters |
| 19 | College Dashboard, Bulk student management, University partnerships |
| 20 | Performance optimization, A/B testing framework, Analytics pipeline |

**Key Metrics:**
- Viral coefficient >1.0 (each user brings 1+ new users)
- Recruiter dashboard attracting 100+ recruiters
- College dashboard onboarding 10+ universities

---

## Environment Variables

```env
# .env.example

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Django
DJANGO_SECRET_KEY=your-django-secret
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DATABASE_URL=postgresql://postgres:password@db.supabase.co:5432/postgres

# AI Providers
OLLAMA_BASE_URL=http://localhost:11434
OPENAI_API_KEY=sk-your-openai-key
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key

# GitHub
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# LinkedIn
LINKEDIN_CLIENT_ID=your-linkedin-client-id
LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Backend
CORS_ALLOWED_ORIGINS=http://localhost:3000

# Production: use None when the frontend and API are on different sites.
# Auth cookies are Secure automatically when Django DEBUG is False.
AUTH_COOKIE_SAMESITE=None
```

---

## Docker Configuration

```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:8000/api/v1
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/resumeforge
      - OLLAMA_BASE_URL=http://ollama:11434
    depends_on:
      - db
      - ollama

  db:
    image: supabase/postgres:15.1.0
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: resumeforge
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./supabase/migrations:/docker-entrypoint-initdb.d

  ollama:
    image: ollama/ollama:latest
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama

volumes:
  postgres_data:
  ollama_data:
```

---

## Performance Considerations

### Frontend Optimization
- **Server Components:** Use React Server Components for initial page loads
- **Streaming:** Implement streaming SSR for faster TTFB
- **Code Splitting:** Dynamic imports for heavy components (PDF viewer, editor)
- **Image Optimization:** Next.js Image component for all user uploads
- **Caching:** Implement stale-while-revalidate for API responses

### Backend Optimization
- **Database Indexing:** Strategic indexes on frequently queried columns
- **Query Optimization:** Use `select_related` and `prefetch_related` for ORM queries
- **Caching:** Redis for session data and frequently accessed resume templates
- **Background Tasks:** Celery for AI processing, PDF generation, email sending
- **Rate Limiting:** Throttle API endpoints to prevent abuse

### AI Optimization
- **Prompt Caching:** Cache common AI responses for similar inputs
- **Streaming Responses:** Stream AI-generated content for better UX
- **Model Selection:** Use Ollama for dev, OpenAI for prod (cost optimization)
- **Batch Processing:** Batch multiple analysis requests when possible

---

## Security Considerations

- **Authentication:** JWT tokens with short expiration, refresh token rotation
- **Authorization:** Row Level Security (RLS) on all Supabase tables
- **Input Validation:** Zod schemas on frontend, DRF serializers on backend
- **Rate Limiting:** 100 requests/minute for authenticated users
- **CSRF Protection:** SameSite cookies, CSRF tokens for mutations
- **Content Security:** Sanitize all user-generated content before rendering
- **File Upload:** Validate file types, scan for malware, limit file sizes
- **API Security:** HTTPS only, API key rotation, audit logging

---

*This document serves as the single source of truth for ResumeForge architecture. All development decisions should reference this document. Last updated: June 2026.*