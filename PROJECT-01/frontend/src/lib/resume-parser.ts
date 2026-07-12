import type { Resume, PersonalInfo, Experience, Education, Skill, Project, Certification } from '@/types'
import { generateId } from '@/lib/utils'

export interface ParseResult {
  resume: Partial<Resume>
  confidence: number
  sections: {
    personalInfo: { found: boolean; confidence: number }
    summary: { found: boolean; confidence: number }
    experience: { found: boolean; count: number; confidence: number }
    education: { found: boolean; count: number; confidence: number }
    skills: { found: boolean; count: number; confidence: number }
    projects: { found: boolean; count: number; confidence: number }
    certifications: { found: boolean; count: number; confidence: number }
  }
  warnings: string[]
}

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
const PHONE_PATTERN = /(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/
const LINKEDIN_PATTERN = /(?:linkedin\.com\/in\/[a-zA-Z0-9_-]+)/i
const GITHUB_PATTERN = /(?:github\.com\/[a-zA-Z0-9_-]+)/i
const URL_PATTERN = /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?/

const DATE_PATTERNS = [
  /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+\d{4}\s*[-–—]\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+\d{4}/i,
  /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+\d{4}\s*[-–—]\s*(?:Present|Current|Now)/i,
  /\d{1,2}\/\d{4}\s*[-–—]\s*(?:\d{1,2}\/\d{4}|Present|Current|Now)/i,
  /\d{4}\s*[-–—]\s*(?:\d{4}|Present|Current|Now)/i,
  /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+\d{4}/i,
]

const SECTION_PATTERNS = {
  summary: /(?:summary|profile|about|objective|professional\s+summary|career\s+summary)/i,
  experience: /(?:experience|employment|work\s+history|professional\s+experience|work\s+experience)/i,
  education: /(?:education|academic|qualification|degrees?|education\s+and\s+training)/i,
  skills: /(?:skills|competencies|technologies|proficiencies|technical\s+skills|core\s+competencies)/i,
  projects: /(?:projects|portfolio|key\s+projects|personal\s+projects|notable\s+projects)/i,
  certifications: /(?:certifications?|licenses?|credentials?|awards?|certifications?\s+and\s+licenses)/i,
}

const TECH_SKILLS = [
  'javascript', 'typescript', 'python', 'java', 'c\\+\\+', 'c#', 'ruby', 'go', 'rust', 'php', 'swift', 'kotlin',
  'react', 'vue', 'angular', 'svelte', 'next\\.?js', 'nuxt\\.?js', 'node\\.?js', 'express', 'django', 'flask',
  'spring', 'rails', 'laravel', 'asp\\.net', 'fastapi',
  'html', 'css', 'sass', 'less', 'tailwind', 'bootstrap', 'material[- ]ui', 'chakra',
  'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'dynamodb', 'sqlite', 'oracle', 'sql server',
  'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'jenkins', 'ci/cd', 'terraform', 'ansible',
  'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence',
  'figma', 'sketch', 'adobe', 'photoshop', 'illustrator', 'indesign',
  'linux', 'unix', 'windows', 'macos', 'bash', 'powershell',
  'rest', 'graphql', 'grpc', 'websocket', 'soap',
  'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'nlp', 'ai',
  'agile', 'scrum', 'kanban', 'jira', 'trello',
  'sql', 'nosql', 'orm', 'graphql', 'rest api',
]

function extractDateRange(text: string): { startDate: string; endDate: string; isCurrent: boolean } | null {
  for (const pattern of DATE_PATTERNS) {
    const match = text.match(pattern)
    if (match) {
      const dateStr = match[0]
      const parts = dateStr.split(/[-–—]/).map((s) => s.trim())
      const startDate = parts[0] || ''
      const endDate = parts[1] || ''
      const isCurrent = /present|current|now/i.test(endDate)
      return { startDate, endDate: isCurrent ? '' : endDate, isCurrent }
    }
  }
  return null
}

function cleanText(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/ {3,}/g, '  ')
    .trim()
}

function splitIntoLines(text: string): string[] {
  return text.split('\n').map((l) => l.trim()).filter(Boolean)
}

export function detectSections(text: string): Record<string, { start: number; end: number }> {
  const sections: Record<string, { start: number; end: number }> = {}
  const lines = splitIntoLines(text)
  const sectionKeys = Object.keys(SECTION_PATTERNS) as (keyof typeof SECTION_PATTERNS)[]

  const foundSections: { key: string; lineIndex: number }[] = []

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    for (const key of sectionKeys) {
      if (SECTION_PATTERNS[key].test(line) && line.length < 60) {
        foundSections.push({ key, lineIndex: i })
        break
      }
    }
  }

  for (let i = 0; i < foundSections.length; i++) {
    const current = foundSections[i]
    const next = foundSections[i + 1]
    sections[current.key] = {
      start: current.lineIndex,
      end: next ? next.lineIndex : lines.length,
    }
  }

  return sections
}

function getSectionText(text: string, sectionName: string): string {
  const sections = detectSections(text)
  const section = sections[sectionName]
  if (!section) return ''

  const lines = splitIntoLines(text)
  return lines.slice(section.start, section.end).join('\n')
}

export function extractPersonalInfo(text: string): { info: PersonalInfo; confidence: number } {
  const lines = splitIntoLines(text)
  const info: PersonalInfo = {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    location: '',
  }
  let confidence = 0

  const emailMatch = text.match(EMAIL_PATTERN)
  if (emailMatch) {
    info.email = emailMatch[0]
    confidence += 0.25
  }

  const phoneMatch = text.match(PHONE_PATTERN)
  if (phoneMatch) {
    info.phone = phoneMatch[0].trim()
    confidence += 0.2
  }

  const linkedinMatch = text.match(LINKEDIN_PATTERN)
  if (linkedinMatch) {
    info.linkedin_url = `https://${linkedinMatch[0]}`
    confidence += 0.1
  }

  const githubMatch = text.match(GITHUB_PATTERN)
  if (githubMatch) {
    info.github_url = `https://${githubMatch[0]}`
    confidence += 0.1
  }

  const linesBeforeSummary: string[] = []
  const summaryIdx = lines.findIndex((l) => SECTION_PATTERNS.summary.test(l))
  const experienceIdx = lines.findIndex((l) => SECTION_PATTERNS.experience.test(l))
  const endIdx = summaryIdx !== -1 ? summaryIdx : experienceIdx !== -1 ? experienceIdx : Math.min(lines.length, 8)

  for (let i = 0; i < endIdx; i++) {
    const line = lines[i]
    if (EMAIL_PATTERN.test(line) || PHONE_PATTERN.test(line) || LINKEDIN_PATTERN.test(line) || GITHUB_PATTERN.test(line)) continue
    if (line.length > 0 && line.length < 80) {
      linesBeforeSummary.push(line)
    }
  }

  if (linesBeforeSummary.length > 0) {
    const nameLine = linesBeforeSummary[0]
    if (!nameLine.includes('@') && !/\d{3}/.test(nameLine)) {
      const nameParts = nameLine.split(/\s+/)
      if (nameParts.length >= 2) {
        info.first_name = nameParts[0]
        info.last_name = nameParts.slice(1).join(' ')
        confidence += 0.25
      } else if (nameParts.length === 1) {
        info.first_name = nameParts[0]
        confidence += 0.1
      }
    }
  }

  for (const line of linesBeforeSummary) {
    if (info.location) break
    const locationMatch = line.match(
      /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*),\s*([A-Z]{2}|[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i
    )
    if (locationMatch && !EMAIL_PATTERN.test(line)) {
      info.location = locationMatch[0]
      confidence += 0.1
      break
    }
  }

  if (!info.location) {
    for (const line of linesBeforeSummary) {
      if (/^\d{5}(?:-\d{4})?$/.test(line.trim())) {
        info.location = line.trim()
        confidence += 0.05
        break
      }
    }
  }

  const urlMatches = text.match(URL_PATTERN)
  if (urlMatches && !info.portfolio_url && !info.linkedin_url && !info.github_url) {
    const url = urlMatches[0]
    if (!url.includes('linkedin') && !url.includes('github')) {
      info.portfolio_url = url.startsWith('http') ? url : `https://${url}`
      confidence += 0.05
    }
  }

  const titleKeywords = [
    /(?:senior|junior|lead|principal|staff|chief|head|director|vp|manager|engineer|developer|architect|designer|analyst|consultant|specialist|coordinator|officer|executive)/i,
  ]
  for (const line of linesBeforeSummary) {
    for (const pattern of titleKeywords) {
      if (pattern.test(line) && line.length < 60 && !line.includes('@')) {
        info.professional_title = line.trim()
        confidence += 0.05
        break
      }
    }
    if (info.professional_title) break
  }

  return { info, confidence: Math.min(confidence, 1) }
}

export function extractSummary(text: string): { text: string; confidence: number } {
  const sectionText = getSectionText(text, 'summary')
  if (!sectionText) return { text: '', confidence: 0 }

  const lines = splitIntoLines(sectionText)
  const summaryLines = lines.filter((line) => {
    const lower = line.toLowerCase()
    const isSectionHeader = Object.values(SECTION_PATTERNS).some((p) => p.test(line) && line.length < 60)
    return !isSectionHeader && line.length > 0
  })

  const summaryText = summaryLines.join(' ').trim()
  const confidence = summaryText.length > 50 ? 0.9 : summaryText.length > 20 ? 0.7 : 0.4

  return { text: summaryText, confidence }
}

export function extractExperience(text: string): { entries: Experience[]; confidence: number } {
  const sectionText = getSectionText(text, 'experience')
  if (!sectionText) return { entries: [], confidence: 0 }

  const lines = splitIntoLines(sectionText)
  const entries: Experience[] = []
  let confidence = 0

  const experienceBlocks: string[][] = []
  let currentBlock: string[] = []
  let isHeaderFound = false

  for (const line of lines) {
    const isSectionHeader = Object.values(SECTION_PATTERNS).some((p) => p.test(line) && line.length < 60)
    if (isSectionHeader && !isHeaderFound) {
      isHeaderFound = true
      continue
    }
    if (!isHeaderFound) continue

    const hasDate = DATE_PATTERNS.some((p) => p.test(line))
    const isBullet = /^[•\-*▪▸►]\s/.test(line) || /^\d+\.\s/.test(line)

    if (hasDate && currentBlock.length > 0) {
      experienceBlocks.push([...currentBlock])
      currentBlock = [line]
    } else if (hasDate && currentBlock.length === 0) {
      currentBlock = [line]
    } else if (isBullet && currentBlock.length === 0) {
      currentBlock = [line]
    } else {
      currentBlock.push(line)
    }
  }
  if (currentBlock.length > 0) {
    experienceBlocks.push(currentBlock)
  }

  for (const block of experienceBlocks) {
    if (block.length === 0) continue

    const fullBlock = block.join(' ')
    const dateRange = extractDateRange(fullBlock)

    let position = ''
    let company = ''
    let location = ''
    const highlights: string[] = []

    const nonDateLines = block.filter((l) => !DATE_PATTERNS.some((p) => p.test(l)))

    if (nonDateLines.length >= 2) {
      position = nonDateLines[0]
      company = nonDateLines[1]
      if (nonDateLines.length >= 3) {
        const thirdLine = nonDateLines[2]
        if (/[,]/.test(thirdLine) || /(?:remote|onsite|hybrid)/i.test(thirdLine)) {
          location = thirdLine
        }
      }
    } else if (nonDateLines.length === 1) {
      const parts = nonDateLines[0].split(/\s+(?:at|@|–|-)\s+/i)
      if (parts.length >= 2) {
        position = parts[0]
        company = parts.slice(1).join(' ')
      } else {
        position = nonDateLines[0]
      }
    }

    for (const line of block) {
      if (/^[•\-*▪▸►]\s/.test(line) || /^\d+\.\s/.test(line)) {
        highlights.push(line.replace(/^[•\-*▪▸►]\s*/, '').replace(/^\d+\.\s*/, ''))
      }
    }

    entries.push({
      id: generateId(),
      position,
      company,
      location,
      start_date: dateRange?.startDate || '',
      end_date: dateRange?.endDate || '',
      is_current: dateRange?.isCurrent || false,
      description: '',
      highlights,
    })

    confidence += 0.15
  }

  return { entries, confidence: Math.min(confidence, 1) }
}

export function extractEducation(text: string): { entries: Education[]; confidence: number } {
  const sectionText = getSectionText(text, 'education')
  if (!sectionText) return { entries: [], confidence: 0 }

  const lines = splitIntoLines(sectionText)
  const entries: Education[] = []
  let confidence = 0

  const educationBlocks: string[][] = []
  let currentBlock: string[] = []
  let isHeaderFound = false

  const degreePattern = /(?:bachelor|master|ph\.?d|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|associate|diploma|certificate|degree)/i

  for (const line of lines) {
    const isSectionHeader = Object.values(SECTION_PATTERNS).some((p) => p.test(line) && line.length < 60)
    if (isSectionHeader && !isHeaderFound) {
      isHeaderFound = true
      continue
    }
    if (!isHeaderFound) continue

    const hasDate = DATE_PATTERNS.some((p) => p.test(line))
    const hasDegree = degreePattern.test(line)

    if ((hasDate || hasDegree) && currentBlock.length > 0) {
      educationBlocks.push([...currentBlock])
      currentBlock = [line]
    } else {
      currentBlock.push(line)
    }
  }
  if (currentBlock.length > 0) {
    educationBlocks.push(currentBlock)
  }

  for (const block of educationBlocks) {
    if (block.length === 0) continue

    const fullBlock = block.join(' ')
    const dateRange = extractDateRange(fullBlock)

    let institution = ''
    let degree = ''
    let fieldOfStudy = ''
    const highlights: string[] = []

    const nonDateLines = block.filter((l) => !DATE_PATTERNS.some((p) => p.test(l)))

    for (const line of nonDateLines) {
      if (degreePattern.test(line)) {
        const parts = line.split(/\s+(?:in|of|–|-)\s+/i)
        if (parts.length >= 2) {
          degree = parts[0].trim()
          fieldOfStudy = parts.slice(1).join(' ').trim()
        } else {
          degree = line.trim()
        }
      } else if (!institution) {
        institution = line.trim()
      } else {
        highlights.push(line.trim())
      }
    }

    const gpaMatch = fullBlock.match(/(?:gpa|grade\s*point\s*average)[:\s]*([\d.]+\s*(?:\/\s*[\d.]+)?)/i)

    entries.push({
      id: generateId(),
      institution,
      degree,
      field_of_study: fieldOfStudy,
      start_date: dateRange?.startDate || '',
      end_date: dateRange?.endDate || '',
      gpa: gpaMatch ? gpaMatch[1] : undefined,
      highlights,
    })

    confidence += 0.15
  }

  return { entries, confidence: Math.min(confidence, 1) }
}

export function extractSkills(text: string): { entries: Skill[]; confidence: number } {
  const sectionText = getSectionText(text, 'skills')
  if (!sectionText) {
    const detectedSkills: Skill[] = []
    const lowerText = text.toLowerCase()
    for (const skillPattern of TECH_SKILLS) {
      const regex = new RegExp(`\\b${skillPattern}\\b`, 'i')
      if (regex.test(lowerText)) {
        const name = skillPattern.replace(/\\[.+?\\]/g, '').replace(/\./g, '')
        if (!detectedSkills.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
          detectedSkills.push({
            id: generateId(),
            name: name.charAt(0).toUpperCase() + name.slice(1),
            category: 'Other',
            proficiency: 'intermediate',
          })
        }
      }
    }
    if (detectedSkills.length > 0) {
      return { entries: detectedSkills, confidence: 0.4 }
    }
    return { entries: [], confidence: 0 }
  }

  const skills: Skill[] = []
  let confidence = 0

  const lines = splitIntoLines(sectionText)
  const skillLines = lines.filter((line) => {
    const isSectionHeader = Object.values(SECTION_PATTERNS).some((p) => p.test(line) && line.length < 60)
    return !isSectionHeader
  })

  const categoryPatterns: Record<string, RegExp> = {
    'Programming Languages': /(?:languages|programming|coding)/i,
    'Frameworks': /(?:frameworks|libraries|platforms)/i,
    'Tools': /(?:tools|software|applications)/i,
    'Databases': /(?:databases|db|data)/i,
    'Cloud Services': /(?:cloud|aws|azure|gcp|infrastructure)/i,
    'Design': /(?:design|ui|ux|visual)/i,
    'Soft Skills': /(?:soft|interpersonal|communication|leadership)/i,
  }

  let currentCategory = 'Other'

  for (const line of skillLines) {
    let matchedCategory = false
    for (const [cat, pattern] of Object.entries(categoryPatterns)) {
      if (pattern.test(line)) {
        currentCategory = cat
        matchedCategory = true
        break
      }
    }
    if (matchedCategory) continue

    const skillSeparator = /[,;•\-*|]/
    const skillItems = line.split(skillSeparator).map((s) => s.trim()).filter(Boolean)

    for (const item of skillItems) {
      const cleaned = item.replace(/^[•\-*▪▸►]\s*/, '').trim()
      if (cleaned.length > 0 && cleaned.length < 60 && !/^\d+$/.test(cleaned)) {
        skills.push({
          id: generateId(),
          name: cleaned,
          category: currentCategory,
          proficiency: 'intermediate',
        })
      }
    }
  }

  if (skills.length === 0) {
    for (const line of skillLines) {
      const words = line.split(/[,;•\-*|]/).map((s) => s.trim()).filter(Boolean)
      for (const word of words) {
        if (TECH_SKILLS.some((s) => new RegExp(`\\b${s}\\b`, 'i').test(word))) {
          skills.push({
            id: generateId(),
            name: word,
            category: 'Other',
            proficiency: 'intermediate',
          })
        }
      }
    }
  }

  confidence = skills.length > 5 ? 0.9 : skills.length > 2 ? 0.7 : skills.length > 0 ? 0.5 : 0

  return { entries: skills, confidence }
}

export function extractProjects(text: string): { entries: Project[]; confidence: number } {
  const sectionText = getSectionText(text, 'projects')
  if (!sectionText) return { entries: [], confidence: 0 }

  const lines = splitIntoLines(sectionText)
  const entries: Project[] = []
  let confidence = 0

  const projectBlocks: string[][] = []
  let currentBlock: string[] = []
  let isHeaderFound = false

  for (const line of lines) {
    const isSectionHeader = Object.values(SECTION_PATTERNS).some((p) => p.test(line) && line.length < 60)
    if (isSectionHeader && !isHeaderFound) {
      isHeaderFound = true
      continue
    }
    if (!isHeaderFound) continue

    const hasDate = DATE_PATTERNS.some((p) => p.test(line))
    const isBullet = /^[•\-*▪▸►]\s/.test(line) || /^\d+\.\s/.test(line)

    if ((hasDate || (isBullet && currentBlock.length > 2)) && currentBlock.length > 0) {
      projectBlocks.push([...currentBlock])
      currentBlock = [line]
    } else {
      currentBlock.push(line)
    }
  }
  if (currentBlock.length > 0) {
    projectBlocks.push(currentBlock)
  }

  for (const block of projectBlocks) {
    if (block.length === 0) continue

    const fullBlock = block.join(' ')
    const dateRange = extractDateRange(fullBlock)

    let name = ''
    let description = ''
    const highlights: string[] = []
    const technologies: string[] = []

    const nonDateLines = block.filter((l) => !DATE_PATTERNS.some((p) => p.test(l)))

    if (nonDateLines.length > 0) {
      name = nonDateLines[0].replace(/^[•\-*▪▸►]\s*/, '').trim()
    }
    if (nonDateLines.length > 1) {
      description = nonDateLines.slice(1).filter((l) => !/^[•\-*▪▸►]\s/.test(l)).join(' ').trim()
    }

    for (const line of block) {
      if (/^[•\-*▪▸►]\s/.test(line) || /^\d+\.\s/.test(line)) {
        const content = line.replace(/^[•\-*▪▸►]\s*/, '').replace(/^\d+\.\s*/, '')
        highlights.push(content)

        const techMatch = content.match(/(?:built with|using|technologies?:?\s*)(.+)/i)
        if (techMatch) {
          const techs = techMatch[1].split(/[,;&]/).map((t) => t.trim()).filter(Boolean)
          technologies.push(...techs)
        }
      }
    }

    const githubMatch = fullBlock.match(GITHUB_PATTERN)
    const urlMatch = fullBlock.match(/(?:https?:\/\/[^\s]+)/)

    entries.push({
      id: generateId(),
      name,
      description,
      url: urlMatch ? urlMatch[0] : undefined,
      github_url: githubMatch ? `https://${githubMatch[0]}` : undefined,
      technologies,
      highlights,
      start_date: dateRange?.startDate,
      end_date: dateRange?.endDate,
    })

    confidence += 0.15
  }

  return { entries, confidence: Math.min(confidence, 1) }
}

export function extractCertifications(text: string): { entries: Certification[]; confidence: number } {
  const sectionText = getSectionText(text, 'certifications')
  if (!sectionText) return { entries: [], confidence: 0 }

  const lines = splitIntoLines(sectionText)
  const entries: Certification[] = []
  let confidence = 0

  const certBlocks: string[][] = []
  let currentBlock: string[] = []
  let isHeaderFound = false

  for (const line of lines) {
    const isSectionHeader = Object.values(SECTION_PATTERNS).some((p) => p.test(line) && line.length < 60)
    if (isSectionHeader && !isHeaderFound) {
      isHeaderFound = true
      continue
    }
    if (!isHeaderFound) continue

    const hasDate = DATE_PATTERNS.some((p) => p.test(line))
    if (hasDate && currentBlock.length > 0) {
      certBlocks.push([...currentBlock])
      currentBlock = [line]
    } else {
      currentBlock.push(line)
    }
  }
  if (currentBlock.length > 0) {
    certBlocks.push(currentBlock)
  }

  for (const block of certBlocks) {
    if (block.length === 0) continue

    const fullBlock = block.join(' ')
    const dateRange = extractDateRange(fullBlock)

    let name = ''
    let issuer = ''

    const nonDateLines = block.filter((l) => !DATE_PATTERNS.some((p) => p.test(l)))

    if (nonDateLines.length > 0) {
      name = nonDateLines[0].replace(/^[•\-*▪▸►]\s*/, '').trim()
    }
    if (nonDateLines.length > 1) {
      issuer = nonDateLines[1].replace(/^[•\-*▪▸►]\s*/, '').trim()
    }

    const credIdMatch = fullBlock.match(/(?:credential\s*(?:id|number|#)[:\s]*)([A-Za-z0-9-]+)/i)

    entries.push({
      id: generateId(),
      name,
      issuer,
      date_obtained: dateRange?.startDate || '',
      expiry_date: dateRange?.endDate,
      credential_id: credIdMatch ? credIdMatch[1] : undefined,
    })

    confidence += 0.15
  }

  return { entries, confidence: Math.min(confidence, 1) }
}

export function parseResumeText(text: string): ParseResult {
  const cleaned = cleanText(text)
  const warnings: string[] = []

  const { info: personalInfo, confidence: personalConfidence } = extractPersonalInfo(cleaned)
  const { text: summaryText, confidence: summaryConfidence } = extractSummary(cleaned)
  const { entries: experience, confidence: experienceConfidence } = extractExperience(cleaned)
  const { entries: education, confidence: educationConfidence } = extractEducation(cleaned)
  const { entries: skills, confidence: skillsConfidence } = extractSkills(cleaned)
  const { entries: projects, confidence: projectsConfidence } = extractProjects(cleaned)
  const { entries: certifications, confidence: certificationsConfidence } = extractCertifications(cleaned)

  if (!personalInfo.email) warnings.push('Could not detect email address')
  if (!personalInfo.phone) warnings.push('Could not detect phone number')
  if (!personalInfo.first_name) warnings.push('Could not detect name')
  if (experience.length === 0) warnings.push('No work experience entries found')
  if (education.length === 0) warnings.push('No education entries found')
  if (skills.length === 0) warnings.push('No skills detected')

  const sections = {
    personalInfo: { found: personalConfidence > 0.2, confidence: personalConfidence },
    summary: { found: summaryConfidence > 0, confidence: summaryConfidence },
    experience: { found: experience.length > 0, count: experience.length, confidence: experienceConfidence },
    education: { found: education.length > 0, count: education.length, confidence: educationConfidence },
    skills: { found: skills.length > 0, count: skills.length, confidence: skillsConfidence },
    projects: { found: projects.length > 0, count: projects.length, confidence: projectsConfidence },
    certifications: { found: certifications.length > 0, count: certifications.length, confidence: certificationsConfidence },
  }

  const confidences = [
    personalConfidence,
    summaryConfidence,
    experienceConfidence,
    educationConfidence,
    skillsConfidence,
    projectsConfidence,
    certificationsConfidence,
  ]
  const overallConfidence = confidences.reduce((a, b) => a + b, 0) / confidences.length

  const resume: Partial<Resume> = {
    personal_info: personalInfo,
    summary: summaryText,
    experience,
    education,
    skills,
    projects,
    certifications,
  }

  return {
    resume,
    confidence: overallConfidence,
    sections,
    warnings,
  }
}
