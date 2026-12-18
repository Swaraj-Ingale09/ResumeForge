/**
 * Real ATS Simulator Analysis Engine
 * Performs genuine analysis on parsed resume text.
 */

import { ParsedFile, detectSections, extractContactInfo } from './file-parser'

// ─── Types ───────────────────────────────────────────────────────────────

export interface SectionScore {
  name: string
  score: number
  status: 'pass' | 'warning' | 'fail'
  message: string
  suggestion: string
  details: string
}

export interface KeywordResult {
  keyword: string
  found: boolean
  count: number
  importance: 'high' | 'medium' | 'low'
  category: string
}

export interface ParsedField {
  label: string
  value: string
  confidence: number
  status: 'detected' | 'partial' | 'missing'
}

export interface ParsedSection {
  name: string
  fields: ParsedField[]
  icon: string
}

export interface FormatCheck {
  id: string
  name: string
  description: string
  status: 'pass' | 'warning' | 'fail'
  details: string
}

export interface AtsAnalysisResult {
  overallScore: number
  sectionScores: SectionScore[]
  keywords: KeywordResult[]
  parsedSections: ParsedSection[]
  formatChecks: FormatCheck[]
  recommendations: { priority: 'high' | 'medium' | 'low'; text: string; impact: string }[]
  stats: {
    totalChars: number
    wordCount: number
    sectionsDetected: number
    totalSections: number
    linesCount: number
    pagesCount: number
  }
}

// ─── Common resume keywords by category ──────────────────────────────────

const KEYWORD_CATEGORIES: Record<string, { keywords: string[]; importance: 'high' | 'medium' | 'low' }> = {
  'Programming Languages': {
    keywords: ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'rust', 'php', 'swift', 'kotlin', 'scala', 'r', 'matlab', 'sql', 'html', 'css', 'sass', 'less'],
    importance: 'high',
  },
  'Frameworks & Libraries': {
    keywords: ['react', 'angular', 'vue', 'next.js', 'nuxt', 'node.js', 'express', 'django', 'flask', 'spring', 'rails', 'laravel', 'asp.net', 'fastapi', 'svelte', 'remix'],
    importance: 'high',
  },
  'Cloud & DevOps': {
    keywords: ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins', 'ci/cd', 'gitlab', 'github actions', 'ansible', 'puppet', 'cloudformation', 'lambda', 'ecs', 'ec2', 's3'],
    importance: 'high',
  },
  'Databases': {
    keywords: ['postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'dynamodb', 'cassandra', 'oracle', 'sql server', 'sqlite', 'neo4j', 'firebase', 'supabase'],
    importance: 'high',
  },
  'Soft Skills': {
    keywords: ['leadership', 'communication', 'teamwork', 'problem-solving', 'analytical', 'creative', 'adaptable', 'organized', 'detail-oriented', 'self-motivated', 'collaborative', 'mentoring'],
    importance: 'medium',
  },
  'Methodologies': {
    keywords: ['agile', 'scrum', 'kanban', 'lean', 'waterfall', 'tdd', 'bdd', 'pair programming', 'code review', 'microservices', 'rest api', 'graphql', 'websockets'],
    importance: 'medium',
  },
}

const HIGH_IMPORTANCE_KEYWORDS = [
  'experience', 'years', 'managed', 'led', 'developed', 'implemented', 'designed', 'built', 'launched', 'improved', 'reduced', 'increased',
  'team', 'project', 'results', 'achievement', 'skills', 'qualification',
]

// ─── Section Scoring ─────────────────────────────────────────────────────

function scoreContactInfo(text: string, sections: ReturnType<typeof detectSections>): SectionScore {
  const contact = extractContactInfo(text)
  const found = [contact.email, contact.phone, contact.linkedin, contact.location].filter(Boolean).length

  let score = 0
  let message = ''
  const suggestions: string[] = []

  if (contact.email) score += 30
  else suggestions.push('Add a professional email address')

  if (contact.phone) score += 25
  else suggestions.push('Add a phone number')

  if (contact.linkedin) score += 20
  else suggestions.push('Add LinkedIn profile URL')

  if (contact.location) score += 15
  else suggestions.push('Add city/state location')

  if (contact.github) score += 10

  if (score >= 80) message = 'Contact information is complete'
  else if (score >= 50) message = `Found ${found}/4 key contact fields`
  else message = 'Missing critical contact information'

  return {
    name: 'Contact Information',
    score: Math.min(score, 100),
    status: score >= 80 ? 'pass' : score >= 50 ? 'warning' : 'fail',
    message,
    suggestion: suggestions[0] || 'Add portfolio or personal website',
    details: `Email: ${contact.email ? 'Found' : 'Missing'} | Phone: ${contact.phone ? 'Found' : 'Missing'} | LinkedIn: ${contact.linkedin ? 'Found' : 'Missing'} | Location: ${contact.location ? 'Found' : 'Missing'}`,
  }
}

function scoreSummary(text: string, sections: ReturnType<typeof detectSections>): SectionScore {
  const summarySection = sections.find(s => /summary|objective|profile|about/i.test(s.name))
  const content = summarySection?.content || ''

  const words = content.split(/\s+/).filter(w => w.length > 0)
  const wordCount = words.length

  let score = 0
  if (summarySection) score += 30
  if (wordCount >= 20) score += 20
  if (wordCount >= 40) score += 15
  if (wordCount <= 80) score += 10
  if (/[0-9]+/.test(content)) score += 10 // has numbers/metrics
  if (/\b(results|achieved|improved|reduced|increased|led|managed|developed|built)\b/i.test(content)) score += 15

  let message = ''
  if (!summarySection) message = 'No summary/objective section found'
  else if (wordCount < 20) message = 'Summary is too short (under 20 words)'
  else if (wordCount > 80) message = 'Summary is too long (over 80 words)'
  else message = `Summary detected (${wordCount} words)`

  return {
    name: 'Professional Summary',
    score: Math.min(score, 100),
    status: score >= 70 ? 'pass' : score >= 40 ? 'warning' : 'fail',
    message,
    suggestion: !summarySection
      ? 'Add a 2-4 sentence professional summary'
      : wordCount < 20
        ? 'Expand to 30-60 words with key achievements'
        : 'Include quantified achievements and target role keywords',
    details: summarySection
      ? `${wordCount} words | ${/[0-9]+/.test(content) ? 'Contains metrics' : 'No metrics found'}`
      : 'Section not detected',
  }
}

function scoreExperience(text: string, sections: ReturnType<typeof detectSections>): SectionScore {
  const expSection = sections.find(s => /experience|employment|work history/i.test(s.name))
  const content = expSection?.content || ''

  // Count job entries by looking for date patterns
  const datePatterns = content.match(/(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{4}\s*[-–—]\s*(?:present|current|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{0,4}/gi) || []
  const jobCount = Math.max(datePatterns.length, (content.match(/\n\s*[-•*]\s/g) || []).length > 5 ? 2 : 1)

  // Count bullet points
  const bulletPoints = (content.match(/^\s*[-•*▪▸→]\s+.+/gm) || []).length

  // Check for quantified achievements
  const metricsCount = (content.match(/\b\d+[%$,KMB]|\$\d+|\d+\+?\s*(?:years?|months?|people|users?|customers?|projects?|team\s+members?)\b/gi) || []).length

  let score = 0
  if (expSection) score += 25
  if (jobCount >= 2) score += 15
  if (jobCount >= 3) score += 10
  if (bulletPoints >= 3) score += 15
  if (bulletPoints >= 6) score += 10
  if (metricsCount >= 2) score += 15
  if (metricsCount >= 5) score += 10
  if (content.length > 200) score += 10

  let message = ''
  if (!expSection) message = 'No experience section found'
  else if (bulletPoints < 3) message = `Only ${bulletPoints} bullet points found`
  else if (metricsCount < 2) message = `${jobCount} positions, ${bulletPoints} bullets, but lacks quantified achievements`
  else message = `${jobCount} positions, ${bulletPoints} bullets, ${metricsCount} metrics`

  return {
    name: 'Work Experience',
    score: Math.min(score, 100),
    status: score >= 70 ? 'pass' : score >= 40 ? 'warning' : 'fail',
    message,
    suggestion: metricsCount < 2
      ? 'Add quantified achievements (e.g., "Increased sales by 25%")'
      : bulletPoints < 3
        ? 'Add more detailed bullet points per role'
        : 'Include leadership and impact metrics',
    details: `Positions: ${jobCount} | Bullets: ${bulletPoints} | Metrics: ${metricsCount}`,
  }
}

function scoreEducation(text: string, sections: ReturnType<typeof detectSections>): SectionScore {
  const eduSection = sections.find(s => /education|academic|qualification/i.test(s.name))
  const content = eduSection?.content || ''

  const hasDegree = /\b(bachelor|master|phd|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|mba|associate|diploma)\b/i.test(content)
  const hasGPA = /\bgpa[:\s]*(\d+\.?\d*)/i.test(content)
  const hasUniversity = /\b(university|college|institute|school|academy)\b/i.test(content)
  const hasYear = /\b(19|20)\d{2}\b/.test(content)
  const hasRelevantCoursework = /coursework|courses|relevant/i.test(content)

  let score = 0
  if (eduSection) score += 25
  if (hasDegree) score += 25
  if (hasUniversity) score += 20
  if (hasGPA) score += 10
  if (hasYear) score += 10
  if (hasRelevantCoursework) score += 10

  let message = ''
  if (!eduSection) message = 'No education section found'
  else if (!hasDegree) message = 'Education section found but degree not clearly stated'
  else message = `Degree detected: ${hasUniversity ? 'University found' : 'No university name'}`

  return {
    name: 'Education',
    score: Math.min(score, 100),
    status: score >= 70 ? 'pass' : score >= 40 ? 'warning' : 'fail',
    message,
    suggestion: !hasDegree
      ? 'Clearly state your degree (e.g., "Bachelor of Science in Computer Science")'
      : !hasGPA
        ? 'Consider adding GPA if 3.5+'
        : 'Add relevant coursework or academic honors',
    details: `Degree: ${hasDegree ? 'Found' : 'Missing'} | University: ${hasUniversity ? 'Found' : 'Missing'} | GPA: ${hasGPA ? 'Found' : 'Missing'}`,
  }
}

function scoreSkills(text: string, sections: ReturnType<typeof detectSections>): SectionScore {
  const skillsSection = sections.find(s => /skills|competencies|expertise/i.test(s.name))
  const content = skillsSection?.content || ''

  // Extract individual skills (comma-separated, bullet points, etc.)
  const skillItems = content
    .split(/[,;•\n]/)
    .map(s => s.trim())
    .filter(s => s.length > 1 && s.length < 50)

  const uniqueSkills = [...new Set(skillItems)]

  // Check for category keywords
  const categoriesPresent = Object.entries(KEYWORD_CATEGORIES).filter(([_, { keywords }]) =>
    keywords.some(kw => content.toLowerCase().includes(kw))
  )

  let score = 0
  if (skillsSection) score += 20
  if (uniqueSkills.length >= 5) score += 15
  if (uniqueSkills.length >= 10) score += 15
  if (uniqueSkills.length >= 15) score += 10
  if (categoriesPresent.length >= 2) score += 15
  if (categoriesPresent.length >= 4) score += 10
  if (content.length > 100) score += 15

  let message = ''
  if (!skillsSection) message = 'No skills section found'
  else if (uniqueSkills.length < 5) message = `Only ${uniqueSkills.length} skills detected`
  else message = `${uniqueSkills.length} skills across ${categoriesPresent.length} categories`

  return {
    name: 'Skills',
    score: Math.min(score, 100),
    status: score >= 70 ? 'pass' : score >= 40 ? 'warning' : 'fail',
    message,
    suggestion: uniqueSkills.length < 10
      ? 'Add 10-15+ relevant technical and soft skills'
      : 'Organize skills by category (Technical, Tools, Soft Skills)',
    details: `Skills found: ${uniqueSkills.length} | Categories: ${categoriesPresent.length}`,
  }
}

function scoreProjects(text: string, sections: ReturnType<typeof detectSections>): SectionScore {
  const projSection = sections.find(s => /projects?|portfolio/i.test(s.name))
  const content = projSection?.content || ''

  const hasLinks = /github\.com|gitlab\.com|bitbucket\.org|vercel\.app|netlify\.app|heroku\.com/i.test(content)
  const hasDescriptions = (content.match(/^\s*[-•*]\s+/gm) || []).length
  const hasTechStack = /built with|technologies|tech stack|using|stack:/i.test(content)

  let score = 0
  if (projSection) score += 40
  if (hasDescriptions >= 2) score += 20
  if (hasLinks) score += 20
  if (hasTechStack) score += 20

  return {
    name: 'Projects',
    score: Math.min(score, 100),
    status: score >= 60 ? 'pass' : score >= 30 ? 'warning' : 'fail',
    message: projSection
      ? `Projects section found with ${hasDescriptions} descriptions`
      : 'No projects section found',
    suggestion: projSection
      ? 'Add project links and tech stack details'
      : 'Add 2-3 relevant projects with descriptions and links',
    details: `Descriptions: ${hasDescriptions} | Links: ${hasLinks ? 'Found' : 'Missing'} | Tech stack: ${hasTechStack ? 'Found' : 'Missing'}`,
  }
}

function scoreCertifications(text: string, sections: ReturnType<typeof detectSections>): SectionScore {
  const certSection = sections.find(s => /certifications?|licenses?|credentials?/i.test(s.name))
  const content = certSection?.content || ''

  const certCount = (content.match(/\n|,/g) || []).length + 1
  const hasIssuer = /aws|google|microsoft|oracle|cisco|comptia|pmi|isc2|linkedin learning|udemy|coursera/i.test(content)

  let score = 0
  if (certSection) score += 40
  if (certCount >= 2) score += 20
  if (hasIssuer) score += 20
  if (certCount >= 3) score += 20

  return {
    name: 'Certifications',
    score: Math.min(score, 100),
    status: score >= 60 ? 'pass' : score >= 30 ? 'warning' : 'fail',
    message: certSection
      ? `${certCount} certification(s) detected`
      : 'No certifications section found',
    suggestion: certSection
      ? 'Add certification dates and issuing organizations'
      : 'Add relevant industry certifications',
    details: `Certifications: ${certCount} | Issuer mentioned: ${hasIssuer ? 'Yes' : 'No'}`,
  }
}

// ─── Keyword Analysis ────────────────────────────────────────────────────

function analyzeKeywords(text: string): KeywordResult[] {
  const lowerText = text.toLowerCase()
  const results: KeywordResult[] = []

  for (const [category, { keywords, importance }] of Object.entries(KEYWORD_CATEGORIES)) {
    for (const keyword of keywords) {
      const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi')
      const matches = lowerText.match(regex) || []
      results.push({
        keyword,
        found: matches.length > 0,
        count: matches.length,
        importance,
        category,
      })
    }
  }

  // Add high-importance general keywords
  for (const keyword of HIGH_IMPORTANCE_KEYWORDS) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi')
    const matches = lowerText.match(regex) || []
    results.push({
      keyword,
      found: matches.length > 0,
      count: matches.length,
      importance: 'high',
      category: 'General',
    })
  }

  return results
}

// ─── Format Checks ───────────────────────────────────────────────────────

function checkFormatting(text: string, file: ParsedFile): FormatCheck[] {
  const checks: FormatCheck[] = []

  // File size check
  checks.push({
    id: 'file-size',
    name: 'File Size',
    description: 'Resume file size check',
    status: file.fileSize > 5 * 1024 * 1024 ? 'fail' : file.fileSize > 2 * 1024 * 1024 ? 'warning' : 'pass',
    details: file.fileSize > 5 * 1024 * 1024
      ? `File is ${(file.fileSize / 1024 / 1024).toFixed(1)}MB — too large (max 5MB)`
      : file.fileSize > 2 * 1024 * 1024
        ? `File is ${(file.fileSize / 1024 / 1024).toFixed(1)}MB — consider reducing`
        : `File is ${(file.fileSize / 1024).toFixed(0)}KB — good size`,
  })

  // Length check
  const wordCount = text.split(/\s+/).filter(w => w.length > 0).length
  checks.push({
    id: 'length',
    name: 'Resume Length',
    description: 'Word count and page recommendation',
    status: wordCount < 200 ? 'fail' : wordCount > 1500 ? 'warning' : wordCount >= 400 ? 'pass' : 'warning',
    details: wordCount < 200
      ? `Only ${wordCount} words — too short (aim for 400-800 words)`
      : wordCount > 1500
        ? `${wordCount} words — may be too long (aim for 400-800 words)`
        : `${wordCount} words — good length`,
  })

  // Contact info presence
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text)
  const hasPhone = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/.test(text)
  checks.push({
    id: 'contact',
    name: 'Contact Information',
    description: 'Email and phone presence',
    status: hasEmail && hasPhone ? 'pass' : hasEmail || hasPhone ? 'warning' : 'fail',
    details: `Email: ${hasEmail ? 'Found' : 'Missing'} | Phone: ${hasPhone ? 'Found' : 'Missing'}`,
  })

  // Special characters / encoding issues
  const weirdChars = text.match(/[^\x00-\x7F]/g) || []
  checks.push({
    id: 'encoding',
    name: 'Character Encoding',
    description: 'Checks for non-standard characters that may confuse ATS',
    status: weirdChars.length > 10 ? 'fail' : weirdChars.length > 3 ? 'warning' : 'pass',
    details: weirdChars.length > 10
      ? `Found ${weirdChars.length} non-standard characters — may cause parsing errors`
      : weirdChars.length > 3
        ? `Found ${weirdChars.length} non-standard characters — review for encoding issues`
        : 'No encoding issues detected',
  })

  // Date format consistency
  const dateFormats = text.match(/(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{4}/gi) || []
  const numericDates = text.match(/\d{1,2}\/\d{1,2}\/\d{2,4}/g) || []
  const dashDates = text.match(/\d{4}\s*[-–—]\s*\d{4}/g) || []
  const mixedDateFormats = (dateFormats.length > 0 ? 1 : 0) + (numericDates.length > 0 ? 1 : 0) + (dashDates.length > 0 ? 1 : 0)

  checks.push({
    id: 'dates',
    name: 'Date Format Consistency',
    description: 'Checks for consistent date formatting',
    status: mixedDateFormats > 2 ? 'fail' : mixedDateFormats > 1 ? 'warning' : 'pass',
    details: mixedDateFormats > 2
      ? 'Multiple date formats detected — use consistent formatting'
      : mixedDateFormats > 1
        ? 'Some date format variation — consider standardizing'
        : 'Date formats appear consistent',
  })

  // Section headers
  const sectionHeaders = text.match(/(?:^|\n)(?:SUMMARY|EXPERIENCE|EDUCATION|SKILLS|PROJECTS|CERTIFICATIONS|ACHIEVEMENTS|CONTACT)[\s:]/gi) || []
  checks.push({
    id: 'sections',
    name: 'Section Headers',
    description: 'Detects standard resume section headers',
    status: sectionHeaders.length >= 4 ? 'pass' : sectionHeaders.length >= 2 ? 'warning' : 'fail',
    details: `${sectionHeaders.length} standard section headers detected`,
  })

  // URL presence
  const urls = text.match(/https?:\/\/[^\s]+/g) || []
  checks.push({
    id: 'urls',
    name: 'URLs & Links',
    description: 'Checks for professional links',
    status: urls.length >= 2 ? 'pass' : urls.length >= 1 ? 'warning' : 'fail',
    details: `${urls.length} URL(s) found — LinkedIn, GitHub, portfolio recommended`,
  })

  // Bullet points
  const bullets = text.match(/^\s*[-•*▪▸→]\s+/gm) || []
  checks.push({
    id: 'bullets',
    name: 'Bullet Point Usage',
    description: 'Checks for structured bullet points',
    status: bullets.length >= 5 ? 'pass' : bullets.length >= 2 ? 'warning' : 'fail',
    details: `${bullets.length} bullet points found — use bullets for experience descriptions`,
  })

  return checks
}

// ─── Main Analysis Function ──────────────────────────────────────────────

export function analyzeResume(file: ParsedFile): AtsAnalysisResult {
  const text = file.text
  const sections = detectSections(text)
  const contactInfo = extractContactInfo(text)

  // Score each section
  const sectionScores = [
    scoreContactInfo(text, sections),
    scoreSummary(text, sections),
    scoreExperience(text, sections),
    scoreEducation(text, sections),
    scoreSkills(text, sections),
    scoreProjects(text, sections),
    scoreCertifications(text, sections),
  ]

  // Calculate overall score (weighted average)
  const weights = [15, 15, 25, 10, 15, 10, 10]
  const overallScore = Math.round(
    sectionScores.reduce((acc, s, i) => acc + s.score * (weights[i] / 100), 0)
  )

  // Analyze keywords
  const keywords = analyzeKeywords(text)
  const keywordsFound = keywords.filter(k => k.found).length
  const highImportanceFound = keywords.filter(k => k.found && k.importance === 'high').length

  // Format checks
  const formatChecks = checkFormatting(text, file)

  // Build parsed sections for display
  const parsedSections: ParsedSection[] = [
    {
      name: 'Contact Information',
      icon: 'User',
      fields: [
        { label: 'Email', value: contactInfo.email || '', confidence: contactInfo.email ? 95 : 0, status: contactInfo.email ? 'detected' : 'missing' },
        { label: 'Phone', value: contactInfo.phone || '', confidence: contactInfo.phone ? 90 : 0, status: contactInfo.phone ? 'detected' : 'missing' },
        { label: 'LinkedIn', value: contactInfo.linkedin || '', confidence: contactInfo.linkedin ? 85 : 0, status: contactInfo.linkedin ? 'detected' : 'missing' },
        { label: 'GitHub', value: contactInfo.github || '', confidence: contactInfo.github ? 85 : 0, status: contactInfo.github ? 'detected' : 'missing' },
        { label: 'Location', value: contactInfo.location || '', confidence: contactInfo.location ? 80 : 0, status: contactInfo.location ? 'detected' : 'missing' },
      ],
    },
    {
      name: 'Experience',
      icon: 'Briefcase',
      fields: [
        {
          label: 'Section Detected',
          value: sections.some(s => /experience|employment/i.test(s.name)) ? 'Yes' : 'No',
          confidence: sections.some(s => /experience|employment/i.test(s.name)) ? 95 : 0,
          status: sections.some(s => /experience|employment/i.test(s.name)) ? 'detected' : 'missing',
        },
        {
          label: 'Bullet Points',
          value: `${(text.match(/^\s*[-•*▪▸→]\s+/gm) || []).length} found`,
          confidence: 80,
          status: (text.match(/^\s*[-•*▪▸→]\s+/gm) || []).length >= 3 ? 'detected' : 'partial',
        },
        {
          label: 'Quantified Achievements',
          value: `${(text.match(/\b\d+[%$,KMB]|\$\d+|\d+\+?\s*(?:years?|months?|people|users?)\b/gi) || []).length} found`,
          confidence: 75,
          status: (text.match(/\b\d+[%$,KMB]|\$\d+|\d+\+?\s*(?:years?|months?|people|users?)\b/gi) || []).length >= 2 ? 'detected' : 'partial',
        },
      ],
    },
    {
      name: 'Education',
      icon: 'GraduationCap',
      fields: [
        {
          label: 'Degree',
          value: /\b(bachelor|master|phd|b\.?s\.?|m\.?s\.?|mba|associate)\b/i.test(text) ? 'Found' : '',
          confidence: /\b(bachelor|master|phd|b\.?s\.?|m\.?s\.?|mba|associate)\b/i.test(text) ? 90 : 0,
          status: /\b(bachelor|master|phd|b\.?s\.?|m\.?s\.?|mba|associate)\b/i.test(text) ? 'detected' : 'missing',
        },
        {
          label: 'University',
          value: /\b(university|college|institute)\b/i.test(text) ? 'Found' : '',
          confidence: /\b(university|college|institute)\b/i.test(text) ? 85 : 0,
          status: /\b(university|college|institute)\b/i.test(text) ? 'detected' : 'missing',
        },
        {
          label: 'GPA',
          value: /gpa[:\s]*(\d+\.?\d*)/i.test(text) ? 'Found' : '',
          confidence: /gpa[:\s]*(\d+\.?\d*)/i.test(text) ? 80 : 0,
          status: /gpa[:\s]*(\d+\.?\d*)/i.test(text) ? 'detected' : 'missing',
        },
      ],
    },
    {
      name: 'Skills',
      icon: 'Wrench',
      fields: [
        {
          label: 'Skills Section',
          value: sections.some(s => /skills|competencies/i.test(s.name)) ? 'Detected' : 'Missing',
          confidence: sections.some(s => /skills|competencies/i.test(s.name)) ? 90 : 0,
          status: sections.some(s => /skills|competencies/i.test(s.name)) ? 'detected' : 'missing',
        },
        {
          label: 'Technical Keywords',
          value: `${keywords.filter(k => k.found && k.category !== 'General' && k.category !== 'Soft Skills').length} found`,
          confidence: 80,
          status: keywords.filter(k => k.found && k.category !== 'General').length >= 5 ? 'detected' : 'partial',
        },
        {
          label: 'Soft Skills',
          value: `${keywords.filter(k => k.found && k.category === 'Soft Skills').length} found`,
          confidence: 70,
          status: keywords.filter(k => k.found && k.category === 'Soft Skills').length >= 2 ? 'detected' : 'partial',
        },
      ],
    },
    {
      name: 'Raw Text Stats',
      icon: 'FileText',
      fields: [
        { label: 'Total Characters', value: text.length.toLocaleString(), confidence: 100, status: 'detected' },
        { label: 'Word Count', value: text.split(/\s+/).filter(w => w.length > 0).length.toString(), confidence: 100, status: 'detected' },
        { label: 'Sections Detected', value: `${sections.length} of 7`, confidence: Math.round((sections.length / 7) * 100), status: sections.length >= 4 ? 'detected' : 'partial' },
      ],
    },
  ]

  // Generate recommendations
  const recommendations: { priority: 'high' | 'medium' | 'low'; text: string; impact: string }[] = []

  // High priority recommendations
  const missingHighKeywords = keywords.filter(k => !k.found && k.importance === 'high').slice(0, 5)
  if (missingHighKeywords.length > 0) {
    recommendations.push({
      priority: 'high',
      text: `Add missing keywords: ${missingHighKeywords.map(k => k.keyword).join(', ')}`,
      impact: `+${Math.min(missingHighKeywords.length * 3, 15)}% ATS compatibility`,
    })
  }

  const failSections = sectionScores.filter(s => s.status === 'fail')
  for (const section of failSections) {
    recommendations.push({
      priority: 'high',
      text: section.suggestion,
      impact: `+${Math.round(section.score * 0.3)}% ${section.name} score`,
    })
  }

  // Medium priority
  const warningSections = sectionScores.filter(s => s.status === 'warning')
  for (const section of warningSections.slice(0, 3)) {
    recommendations.push({
      priority: 'medium',
      text: section.suggestion,
      impact: `+${Math.round(section.score * 0.2)}% ${section.name} score`,
    })
  }

  // Low priority
  if (!text.match(/certifications?|licenses?/i)) {
    recommendations.push({
      priority: 'low',
      text: 'Add a certifications section for industry credentials',
      impact: '+5% credibility score',
    })
  }

  if ((text.match(/^\s*[-•*▪▸→]\s+/gm) || []).length < 5) {
    recommendations.push({
      priority: 'low',
      text: 'Use more bullet points to structure experience descriptions',
      impact: '+8% readability score',
    })
  }

  // Stats
  const wordCount = text.split(/\s+/).filter(w => w.length > 0).length
  const lineCount = text.split('\n').length

  return {
    overallScore,
    sectionScores,
    keywords,
    parsedSections,
    formatChecks,
    recommendations: recommendations.slice(0, 8),
    stats: {
      totalChars: text.length,
      wordCount,
      sectionsDetected: sections.length,
      totalSections: 7,
      linesCount: lineCount,
      pagesCount: file.pages || 1,
    },
  }
}
