export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  RESUME_BUILDER: '/resume/builder',
  RESUME_ANALYZE: '/resume/analyze',
  RESUME_COVER_LETTER: '/resume/cover-letter',
  RESUME_JD_OPTIMIZER: '/resume/jd-optimizer',
  JOBS: '/jobs',
  PORTFOLIO: '/portfolio',
  SETTINGS: '/settings',
  GITHUB: '/github',
  SKILL_GAP: '/skill-gap',
  LINKEDIN: '/linkedin',
  INTERVIEW: '/interview',
  ATS_SIMULATOR: '/ats-simulator',
  ACHIEVEMENTS: '/achievements',
  CAREER_ROADMAP: '/career-roadmap',
  ROAST: '/roast',
  BATTLE: '/battle',
} as const

export interface ResumeTemplate {
  id: string
  name: string
  description: string
  category: 'modern' | 'classic' | 'minimal' | 'creative' | 'executive'
  accentColor: string
  fontFamily: string
}

export const RESUME_TEMPLATES: ResumeTemplate[] = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean, contemporary design with subtle accents',
    category: 'modern',
    accentColor: '#000000',
    fontFamily: 'Inter',
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional professional layout, timeless style',
    category: 'classic',
    accentColor: '#1a365d',
    fontFamily: 'Georgia',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Simple, elegant formatting with max whitespace',
    category: 'minimal',
    accentColor: '#374151',
    fontFamily: 'Inter',
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Bold design with colored sidebar for creative roles',
    category: 'creative',
    accentColor: '#7c3aed',
    fontFamily: 'Inter',
  },
  {
    id: 'executive',
    name: 'Executive',
    description: 'Sophisticated layout for senior professionals',
    category: 'executive',
    accentColor: '#1e293b',
    fontFamily: 'Georgia',
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Corporate standard with two-column header',
    category: 'classic',
    accentColor: '#1a365d',
    fontFamily: 'Inter',
  },
  {
    id: 'it',
    name: 'IT Specialist',
    description: 'Tech-focused layout with prominent skills',
    category: 'modern',
    accentColor: '#0d9488',
    fontFamily: 'Inter',
  },
  {
    id: 'functional',
    name: 'Functional',
    description: 'Skills-focused format, ideal for career changers',
    category: 'modern',
    accentColor: '#2563eb',
    fontFamily: 'Inter',
  },
  {
    id: 'college',
    name: 'College',
    description: 'Entry-level friendly, education and projects first',
    category: 'minimal',
    accentColor: '#7c3aed',
    fontFamily: 'Inter',
  },
  {
    id: 'skill-based',
    name: 'Skill-Based',
    description: 'Competency showcase with proficiency bars',
    category: 'modern',
    accentColor: '#16a34a',
    fontFamily: 'Inter',
  },
  {
    id: 'hybrid',
    name: 'Hybrid',
    description: 'Best of chronological and functional formats',
    category: 'modern',
    accentColor: '#ea580c',
    fontFamily: 'Inter',
  },
  {
    id: 'simple',
    name: 'Simple',
    description: 'Ultra-clean, no frills, just content',
    category: 'minimal',
    accentColor: '#374151',
    fontFamily: 'Inter',
  },
  {
    id: 'tech',
    name: 'Tech',
    description: 'Developer portfolio style with monospace accents',
    category: 'modern',
    accentColor: '#111827',
    fontFamily: 'Inter',
  },
  {
    id: 'chronological',
    name: 'Chronological',
    description: 'Strict reverse-chronological with timeline',
    category: 'classic',
    accentColor: '#1a365d',
    fontFamily: 'Inter',
  },
  {
    id: 'combined',
    name: 'Combined',
    description: 'Split layout with skills and experience columns',
    category: 'modern',
    accentColor: '#2563eb',
    fontFamily: 'Inter',
  },
  {
    id: 'designer',
    name: 'Designer',
    description: 'Visual layout with color blocks and creative typography',
    category: 'creative',
    accentColor: '#7c3aed',
    fontFamily: 'Inter',
  },
]

export const TEMPLATE_THemes: Record<string, { primaryColor: string; fontFamily: string }> = {
  modern: { primaryColor: '#000000', fontFamily: 'Inter' },
  classic: { primaryColor: '#1a365d', fontFamily: 'Georgia' },
  minimal: { primaryColor: '#374151', fontFamily: 'Inter' },
  creative: { primaryColor: '#7c3aed', fontFamily: 'Inter' },
  executive: { primaryColor: '#1e293b', fontFamily: 'Georgia' },
  professional: { primaryColor: '#1a365d', fontFamily: 'Inter' },
  it: { primaryColor: '#0d9488', fontFamily: 'Inter' },
  functional: { primaryColor: '#2563eb', fontFamily: 'Inter' },
  college: { primaryColor: '#7c3aed', fontFamily: 'Inter' },
  'skill-based': { primaryColor: '#16a34a', fontFamily: 'Inter' },
  hybrid: { primaryColor: '#ea580c', fontFamily: 'Inter' },
  simple: { primaryColor: '#374151', fontFamily: 'Inter' },
  tech: { primaryColor: '#111827', fontFamily: 'Inter' },
  chronological: { primaryColor: '#1a365d', fontFamily: 'Inter' },
  combined: { primaryColor: '#2563eb', fontFamily: 'Inter' },
  designer: { primaryColor: '#7c3aed', fontFamily: 'Inter' },
}

export const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frameworks',
  'Tools',
  'Databases',
  'Cloud Services',
  'Design',
  'Soft Skills',
  'Other',
] as const

export const JOB_STATUS = [
  'wishlist',
  'applied',
  'interview',
  'offer',
  'rejected',
  'accepted',
] as const

export const ANALYSIS_CATEGORIES = [
  'keyword_match',
  'formatting',
  'content_quality',
  'ats_compatibility',
  'overall_score',
] as const

export const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
export const ACCEPTED_RESUME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

export const COLOR_PRESETS = [
  { name: 'Black', value: '#000000' },
  { name: 'Navy', value: '#1a365d' },
  { name: 'Slate', value: '#374151' },
  { name: 'Purple', value: '#7c3aed' },
  { name: 'Blue', value: '#2563eb' },
  { name: 'Teal', value: '#0d9488' },
  { name: 'Green', value: '#16a34a' },
  { name: 'Red', value: '#dc2626' },
  { name: 'Orange', value: '#ea580c' },
  { name: 'Pink', value: '#db2777' },
]

export const FONT_OPTIONS = [
  { name: 'Inter', value: 'Inter' },
  { name: 'Georgia', value: 'Georgia' },
  { name: 'Times New Roman', value: 'Times New Roman' },
  { name: 'Arial', value: 'Arial' },
  { name: 'Calibri', value: 'Calibri' },
  { name: 'Garamond', value: 'Garamond' },
]
