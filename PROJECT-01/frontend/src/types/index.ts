export interface User {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Resume {
  id: string
  user_id: string
  title: string
  template: string
  personal_info: PersonalInfo
  summary: string
  experience: Experience[]
  education: Education[]
  skills: Skill[]
  projects: Project[]
  certifications: Certification[]
  created_at: string
  updated_at: string
}

export interface PersonalInfo {
  first_name: string
  last_name: string
  email: string
  phone: string
  location: string
  linkedin_url?: string
  github_url?: string
  portfolio_url?: string
  website_url?: string
  professional_title?: string
  profile_image?: string
}

export interface Experience {
  id: string
  company: string
  position: string
  location: string
  start_date: string
  end_date?: string
  is_current: boolean
  description: string
  highlights: string[]
}

export interface Education {
  id: string
  institution: string
  degree: string
  field_of_study: string
  start_date: string
  end_date?: string
  gpa?: string
  highlights: string[]
}

export interface Skill {
  id: string
  name: string
  category: string
  proficiency: 'beginner' | 'intermediate' | 'advanced' | 'expert'
}

export interface Project {
  id: string
  name: string
  description: string
  url?: string
  github_url?: string
  technologies: string[]
  highlights: string[]
  start_date?: string
  end_date?: string
}

export interface Certification {
  id: string
  name: string
  issuer: string
  date_obtained: string
  expiry_date?: string
  credential_id?: string
  credential_url?: string
}

export interface Analysis {
  id: string
  resume_id: string
  job_description?: string
  overall_score: number
  keyword_score: number
  formatting_score: number
  content_score: number
  ats_score: number
  suggestions: Suggestion[]
  keyword_matches: KeywordMatch[]
  created_at: string
}

export interface Suggestion {
  id: string
  category: string
  priority: 'high' | 'medium' | 'low'
  title: string
  description: string
  section?: string
}

export interface KeywordMatch {
  keyword: string
  found: boolean
  importance: 'high' | 'medium' | 'low'
}

export interface JobApplication {
  id: string
  user_id: string
  company: string
  position: string
  location: string
  url?: string
  salary_range?: string
  status: JobStatus
  resume_id?: string
  notes: string
  applied_date?: string
  follow_up_date?: string
  created_at: string
  updated_at: string
}

export type JobStatus = 'wishlist' | 'applied' | 'interview' | 'offer' | 'rejected' | 'accepted'

export interface PortfolioItem {
  id: string
  user_id: string
  title: string
  description: string
  image_url?: string
  url?: string
  github_url?: string
  technologies: string[]
  featured: boolean
  order: number
  created_at: string
  updated_at: string
}

export interface Template {
  id: string
  name: string
  description: string
  thumbnail_url: string
  category: string
}

export interface ResumeTheme {
  primaryColor: string
  fontFamily: string
  fontSize: number
  spacing: number
}

export interface ResumeStep {
  id: string
  label: string
  icon: string
}

export const DEFAULT_THEME: ResumeTheme = {
  primaryColor: '#000000',
  fontFamily: 'Inter',
  fontSize: 14,
  spacing: 4,
}

export const RESUME_STEPS: ResumeStep[] = [
  { id: 'personal', label: 'Personal Info', icon: 'User' },
  { id: 'summary', label: 'Summary', icon: 'FileText' },
  { id: 'experience', label: 'Experience', icon: 'Briefcase' },
  { id: 'education', label: 'Education', icon: 'GraduationCap' },
  { id: 'skills', label: 'Skills', icon: 'Wrench' },
  { id: 'projects', label: 'Projects', icon: 'FolderOpen' },
  { id: 'certifications', label: 'Certifications', icon: 'Award' },
  { id: 'cover-letter', label: 'Cover Letter', icon: 'Mail' },
]

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface ApiError {
  message: string
  code?: string
  details?: Record<string, string[]>
}
