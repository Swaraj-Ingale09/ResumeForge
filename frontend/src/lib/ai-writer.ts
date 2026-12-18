import type { Resume, PersonalInfo, Experience, Education, Skill, Project } from '@/types'
import { generateId } from '@/lib/utils'
import { ROLE_SUGGESTIONS } from '@/lib/role-suggestions'

export interface AIWriterInput {
  name?: string
  email?: string
  role?: string
  industry?: string
  yearsOfExperience?: number
  linkedinUrl?: string
  aboutMe?: string
  companyHistory?: string
  education?: string
  skills?: string
  keyAchievements?: string
}

export interface AIWriterSectionResult {
  generated: boolean
  confidence: number
}

export interface AIWriterResult {
  resume: Partial<Resume>
  confidence: number
  sections: {
    personalInfo: AIWriterSectionResult
    summary: AIWriterSectionResult & { options: string[] }
    experience: AIWriterSectionResult & { entries: Experience[] }
    education: AIWriterSectionResult & { entries: Education[] }
    skills: AIWriterSectionResult & { entries: Skill[] }
    projects: AIWriterSectionResult & { entries: Project[] }
  }
  suggestions: string[]
}

function parseCompanyHistory(text: string): Array<{ company: string; role: string; start?: string; end?: string }> {
  const entries: Array<{ company: string; role: string; start?: string; end?: string }> = []
  const segments = text.split(/[,;]\s*|\n+/)

  for (const seg of segments) {
    const trimmed = seg.trim()
    if (!trimmed) continue

    const dateMatch = trimmed.match(/(\d{4})\s*[-–]\s*(present|\d{4})/i)
    const start = dateMatch?.[1]
    const end = dateMatch?.[2]?.toLowerCase() === 'present' ? undefined : dateMatch?.[2]

    let withoutDates = trimmed
    if (dateMatch) {
      withoutDates = trimmed.slice(0, dateMatch.index).trim()
    }

    const parts = withoutDates.split(/\s+/)
    if (parts.length >= 2) {
      const company = parts[0]
      const role = parts.slice(1).join(' ')
      entries.push({ company, role, start, end })
    } else if (parts.length === 1) {
      entries.push({ company: parts[0], role: '' })
    }
  }

  return entries
}

function parseEducationText(text: string): Array<{ institution: string; degree: string; field: string; year?: string }> {
  const entries: Array<{ institution: string; degree: string; field: string; year?: string }> = []
  const segments = text.split(/[,;]\s*|\n+/)

  const degreeMap: Record<string, string> = {
    bs: 'Bachelor of Science',
    ba: 'Bachelor of Arts',
    bsc: 'Bachelor of Science',
    beng: 'Bachelor of Engineering',
    ms: 'Master of Science',
    ma: 'Master of Arts',
    msc: 'Master of Science',
    mba: 'Master of Business Administration',
    meng: 'Master of Engineering',
    mph: 'Master of Public Health',
    mfa: 'Master of Fine Arts',
    phd: 'Doctor of Philosophy',
    doctorate: 'Doctor of Philosophy',
    md: 'Doctor of Medicine',
    jd: 'Juris Doctor',
  }

  for (const seg of segments) {
    const trimmed = seg.trim()
    if (!trimmed) continue

    const yearMatch = trimmed.match(/\b(19|20)\d{2}\b/)
    const year = yearMatch?.[0]
    const withoutYear = year ? trimmed.replace(year, '').trim() : trimmed

    let institution = ''
    let degree = ''
    let field = ''

    const lower = withoutYear.toLowerCase()
    let matchedDegree = ''

    for (const [abbr, full] of Object.entries(degreeMap)) {
      const pattern = new RegExp(`\\b${abbr}\\b`, 'i')
      if (pattern.test(lower)) {
        matchedDegree = full
        break
      }
    }

    if (matchedDegree) {
      degree = matchedDegree
      const parts = withoutYear.split(new RegExp(`\\b${matchedDegree.split(' ')[0]}\\b`, 'i'))
      const remaining = parts.join(' ').trim()
      const tokens = remaining.split(/\s+/)

      if (tokens.length >= 2) {
        field = tokens.slice(0, -1).join(' ')
        institution = tokens[tokens.length - 1]
      } else if (tokens.length === 1) {
        field = tokens[0]
      }
    } else {
      const tokens = withoutYear.split(/\s+/)
      if (tokens.length >= 2) {
        institution = tokens[0]
        degree = tokens.slice(1).join(' ')
      } else {
        institution = tokens[0]
      }
    }

    entries.push({ institution, degree, field, year })
  }

  return entries
}

function parseSkillsText(text: string): string[] {
  return text
    .split(/[,;]\s*|\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function parseAchievements(text: string): string[] {
  return text
    .split(/[,;]\s*|\n+/)
    .map((a) => a.trim())
    .filter(Boolean)
}

function inferCategory(skill: string, role?: string): string {
  const lower = skill.toLowerCase()

  const langKeywords = ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'rust', 'php', 'swift', 'kotlin', 'scala', 'r', 'sql']
  const frameworkKeywords = ['react', 'vue', 'angular', 'next', 'nuxt', 'svelte', 'django', 'flask', 'fastapi', 'express', 'spring', 'rails', 'laravel', 'flutter', 'react native']
  const toolKeywords = ['docker', 'kubernetes', 'k8s', 'terraform', 'ansible', 'jenkins', 'github actions', 'gitlab ci', 'aws', 'gcp', 'azure', 'vercel', 'netlify', 'supabase', 'firebase']
  const softKeywords = ['leadership', 'communication', 'teamwork', 'problem solving', 'critical thinking', 'agile', 'scrum', 'mentoring', 'collaboration']
  const designKeywords = ['figma', 'sketch', 'adobe xd', 'photoshop', 'illustrator', 'ui', 'ux', 'wireframing', 'prototyping']
  const dataKeywords = ['pandas', 'numpy', 'scikit-learn', 'tensorflow', 'pytorch', 'spark', 'hadoop', 'tableau', 'power bi', 'machine learning', 'deep learning', 'nlp']

  if (langKeywords.some((k) => lower.includes(k))) return 'Languages'
  if (frameworkKeywords.some((k) => lower.includes(k))) return 'Frameworks'
  if (toolKeywords.some((k) => lower.includes(k))) return 'Tools'
  if (dataKeywords.some((k) => lower.includes(k))) return 'Data & Analytics'
  if (designKeywords.some((k) => lower.includes(k))) return 'Design'
  if (softKeywords.some((k) => lower.includes(k))) return 'Soft Skills'
  return 'Other'
}

function inferProficiency(skill: string, yearsOfExperience?: number): Skill['proficiency'] {
  const lower = skill.toLowerCase()
  const expertSkills = ['javascript', 'typescript', 'react', 'node', 'python', 'sql']
  if (expertSkills.some((k) => lower.includes(k))) return 'expert'
  if (yearsOfExperience && yearsOfExperience >= 5) return 'advanced'
  if (yearsOfExperience && yearsOfExperience >= 2) return 'intermediate'
  return 'intermediate'
}

export function generateSummary(
  role: string,
  years: number,
  skills: string[],
  industry: string
): string[] {
  const roleData = ROLE_SUGGESTIONS[role]
  if (!roleData) {
    const fallback = `Results-oriented ${role} with ${years} years of experience. Proficient in ${skills.slice(0, 3).join(', ')} with a focus on delivering high-quality results.`
    return [fallback]
  }

  const templates = roleData.summaryTemplates
  const topSkills = skills.slice(0, 3).join(', ')
  const domain = industry || 'technology'

  return templates.map((t) =>
    t
      .replace(/\{years\}/g, String(years))
      .replace(/\{technologies\}/g, topSkills)
      .replace(/\{tools\}/g, topSkills)
      .replace(/\{domain\}/g, domain)
      .replace(/\{industry\}/g, domain)
      .replace(/\{number\}/g, String(Math.max(2, Math.floor(years * 1.5))))
  )
}

export function generateBullets(
  role: string,
  company: string,
  industry: string,
  achievements?: string
): string[] {
  const roleData = ROLE_SUGGESTIONS[role]
  const achievementList = achievements ? parseAchievements(achievements) : []

  const bullets: string[] = []

  if (roleData) {
    const templates = roleData.bulletTemplates.slice(0, 5)
    for (const template of templates) {
      let bullet = template
        .replace(/\{company\}/g, company)
        .replace(/\{domain\}/g, industry || 'the organization')
        .replace(/\{metric\}/g, String(Math.floor(Math.random() * 30) + 10))
        .replace(/\{number\}/g, String(Math.floor(Math.random() * 10) + 2))
        .replace(/\{value\}/g, String(Math.floor(Math.random() * 5) + 1))

      if (achievementList.length > 0) {
        const ach = achievementList[bullets.length % achievementList.length]
        bullet = bullet.replace(
          /\{feature\}|\{project\}|\{use_case\}|\{product\}/,
          ach
        )
      }

      bullets.push(bullet)
    }
  } else {
    bullets.push(
      `Contributed to key projects at ${company}, delivering impactful results aligned with business objectives`,
      `Collaborated with cross-functional teams to improve processes and drive efficiency gains`,
      `Participated in code reviews and knowledge sharing sessions to maintain high quality standards`
    )
  }

  if (achievementList.length > 0) {
    for (const ach of achievementList) {
      if (!bullets.some((b) => b.toLowerCase().includes(ach.toLowerCase().slice(0, 20)))) {
        bullets.push(ach)
      }
    }
  }

  return bullets.slice(0, 6)
}

export function generateExperience(companyHistory: string, role: string): Experience[] {
  const parsed = parseCompanyHistory(companyHistory)

  return parsed.map((entry) => ({
    id: generateId(),
    company: entry.company,
    position: entry.role || role,
    location: '',
    start_date: entry.start ? `${entry.start}-01` : '',
    end_date: entry.end ? `${entry.end}-12` : undefined,
    is_current: !entry.end,
    description: '',
    highlights: generateBullets(role, entry.company, ''),
  }))
}

export function generateSkills(skillsText: string, role: string): Skill[] {
  const skillNames = parseSkillsText(skillsText)
  const roleData = ROLE_SUGGESTIONS[role]

  const allSkills = new Set(skillNames)
  if (roleData) {
    for (const s of roleData.skillsToInclude.slice(0, 8)) {
      allSkills.add(s)
    }
  }

  return Array.from(allSkills).map((name) => ({
    id: generateId(),
    name,
    category: inferCategory(name, role),
    proficiency: inferProficiency(name),
  }))
}

export function generateEducation(educationText: string): Education[] {
  const parsed = parseEducationText(educationText)

  return parsed.map((entry) => ({
    id: generateId(),
    institution: entry.institution,
    degree: entry.degree,
    field_of_study: entry.field,
    start_date: entry.year ? `${entry.year}-09` : '',
    end_date: entry.year ? `${String(Number(entry.year) + 4)}-05` : undefined,
    highlights: [],
  }))
}

function calculateOverallConfidence(result: AIWriterResult): number {
  const { sections } = result
  const weights = {
    personalInfo: 0.15,
    summary: 0.2,
    experience: 0.3,
    education: 0.15,
    skills: 0.15,
    projects: 0.05,
  }

  return Math.round(
    sections.personalInfo.confidence * weights.personalInfo +
    sections.summary.confidence * weights.summary +
    sections.experience.confidence * weights.experience +
    sections.education.confidence * weights.education +
    sections.skills.confidence * weights.skills +
    sections.projects.confidence * weights.projects
  )
}

function generateSuggestions(input: AIWriterInput): string[] {
  const suggestions: string[] = []

  if (!input.aboutMe && (!input.companyHistory || input.companyHistory.length < 20)) {
    suggestions.push('Add a brief "About Me" or more detail about your work history to strengthen your summary.')
  }
  if (!input.keyAchievements) {
    suggestions.push('Add key achievements with numbers (e.g., "Increased revenue 40%") to make bullet points more impactful.')
  }
  if (!input.skills || input.skills.split(/[,;]/).length < 5) {
    suggestions.push('List at least 5 skills for a stronger skills section.')
  }
  if (!input.education) {
    suggestions.push('Add your education details to complete your resume.')
  }
  if (input.yearsOfExperience && input.yearsOfExperience < 2) {
    suggestions.push('Consider adding volunteer work or side projects to fill experience gaps.')
  }
  if (!input.linkedinUrl) {
    suggestions.push('Add your LinkedIn URL to make it easy for recruiters to find you.')
  }

  return suggestions
}

export function generateResumeFromInput(input: AIWriterInput): AIWriterResult {
  const role = input.role || 'Software Engineer'
  const years = input.yearsOfExperience || 3
  const skillsList = input.skills ? parseSkillsText(input.skills) : []
  const nameParts = (input.name || '').trim().split(/\s+/)

  const personalInfo: PersonalInfo = {
    first_name: nameParts[0] || '',
    last_name: nameParts.slice(1).join(' ') || '',
    email: input.email || '',
    phone: '',
    location: '',
    linkedin_url: input.linkedinUrl,
    professional_title: role,
  }

  const summaryOptions = input.aboutMe
    ? [
        input.aboutMe,
        ...generateSummary(role, years, skillsList, input.industry || ''),
      ]
    : generateSummary(role, years, skillsList, input.industry || '')

  const experienceEntries = input.companyHistory
    ? generateExperience(input.companyHistory, role)
    : []

  const educationEntries = input.education
    ? generateEducation(input.education)
    : []

  const skillEntries = input.skills
    ? generateSkills(input.skills, role)
    : []

  const projectEntries: Project[] = []

  const sections = {
    personalInfo: {
      generated: Boolean(input.name || input.email),
      confidence: input.name && input.email ? 95 : input.name ? 80 : 40,
    },
    summary: {
      generated: summaryOptions.length > 0,
      confidence: summaryOptions.length > 0 ? (input.aboutMe ? 90 : 75) : 0,
      options: summaryOptions,
    },
    experience: {
      generated: experienceEntries.length > 0,
      confidence: experienceEntries.length > 0 ? Math.min(90, 60 + experienceEntries.length * 10) : 0,
      entries: experienceEntries,
    },
    education: {
      generated: educationEntries.length > 0,
      confidence: educationEntries.length > 0 ? 85 : 0,
      entries: educationEntries,
    },
    skills: {
      generated: skillEntries.length > 0,
      confidence: skillEntries.length >= 5 ? 85 : skillEntries.length > 0 ? 65 : 0,
      entries: skillEntries,
    },
    projects: {
      generated: projectEntries.length > 0,
      confidence: 0,
      entries: projectEntries,
    },
  }

  const resume: Partial<Resume> = {
    personal_info: personalInfo,
    summary: summaryOptions[0] || '',
    experience: experienceEntries,
    education: educationEntries,
    skills: skillEntries,
    projects: projectEntries,
    certifications: [],
  }

  const result: AIWriterResult = {
    resume,
    confidence: 0,
    sections,
    suggestions: generateSuggestions(input),
  }

  result.confidence = calculateOverallConfidence(result)

  return result
}

export const ROLE_SUGGESTIONS_MAP = ROLE_SUGGESTIONS
