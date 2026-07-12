import type { Resume, Experience, Skill, Project } from '@/types'

export interface JDMatchResult {
  overallScore: number
  keywordMatches: KeywordMatch[]
  missingKeywords: string[]
  skillsGap: SkillsGap
  tailoringSuggestions: TailoringSuggestion[]
  optimizedSummary: string
  optimizedBullets: OptimizedBullet[]
  atsCompatibility: number
  roleDetected: string
  seniorityDetected: string
  industryDetected: string
}

export interface KeywordMatch {
  keyword: string
  found: boolean
  importance: 'critical' | 'important' | 'nice-to-have'
  category: 'skill' | 'tool' | 'framework' | 'certification' | 'soft-skill' | 'industry'
  inResume: boolean
  suggestedPlacement?: string
}

export interface SkillsGap {
  mustHave: string[]
  niceToHave: string[]
  overQualified: string[]
}

export interface TailoringSuggestion {
  section: 'summary' | 'experience' | 'skills' | 'projects'
  action: 'add' | 'modify' | 'remove' | 'reorder'
  priority: 'high' | 'medium' | 'low'
  current?: string
  suggested: string
  reason: string
}

export interface OptimizedBullet {
  originalBullet: string
  optimizedBullet: string
  changes: string[]
  keywordAdded: string[]
  scoreImprovement: number
}

export const SKILLS_DATABASE: Record<string, string[]> = {
  programming: [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'Go', 'Rust',
    'Ruby', 'PHP', 'Swift', 'Kotlin', 'C#', 'Scala', 'R', 'MATLAB',
  ],
  frontend: [
    'React', 'Vue', 'Angular', 'Svelte', 'Next.js', 'Nuxt', 'HTML',
    'CSS', 'Tailwind', 'SASS', 'Redux', 'Zustand', 'GraphQL', 'Webpack',
    'Vite', 'Storybook', 'Material UI', 'Chakra UI', 'Shadcn',
  ],
  backend: [
    'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'Rails',
    'FastAPI', 'NestJS', 'ASP.NET', 'Laravel', 'Fiber', 'Echo',
  ],
  database: [
    'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch',
    'DynamoDB', 'Supabase', 'Firebase', 'SQLite', 'Cassandra',
    'CouchDB', 'Neo4j', 'TimescaleDB',
  ],
  cloud: [
    'AWS', 'GCP', 'Azure', 'Vercel', 'Netlify', 'Cloudflare',
    'Heroku', 'DigitalOcean', 'Linode', 'Fly.io', 'Railway',
  ],
  devops: [
    'Docker', 'Kubernetes', 'CI/CD', 'GitHub Actions', 'Jenkins',
    'Terraform', 'Ansible', 'Puppet', 'Chef', 'Nginx', 'Apache',
    'Prometheus', 'Grafana', 'Datadog', 'New Relic',
  ],
  'ai-ml': [
    'TensorFlow', 'PyTorch', 'OpenAI', 'LangChain', 'Hugging Face',
    'scikit-learn', 'Pandas', 'NumPy', 'Jupyter', 'MLflow',
    'Keras', 'XGBoost', 'spaCy', 'NLTK',
  ],
  design: [
    'Figma', 'Sketch', 'Adobe XD', 'Photoshop', 'Illustrator',
    'Canva', 'InVision', 'Zeplin', 'Miro', 'Blender',
  ],
  mobile: [
    'React Native', 'Flutter', 'iOS', 'Android', 'Expo',
    'SwiftUI', 'Jetpack Compose', 'Ionic', 'Xamarin',
  ],
  testing: [
    'Jest', 'Mocha', 'Cypress', 'Playwright', 'Selenium',
    'Pytest', 'JUnit', 'RSpec', 'Vitest', 'Testing Library',
    'Postman', 'Supertest',
  ],
  soft: [
    'Leadership', 'Communication', 'Team Management', 'Agile',
    'Scrum', 'Problem Solving', 'Mentoring', 'Collaboration',
    'Critical Thinking', 'Time Management', 'Adaptability',
    'Stakeholder Management', 'Cross-functional',
  ],
  security: [
    'OAuth', 'JWT', 'HTTPS', 'SSL', 'CORS', 'XSS Prevention',
    'Penetration Testing', 'OWASP', 'SOC 2', 'GDPR', 'HIPAA',
  ],
  data: [
    'SQL', 'NoSQL', 'ETL', 'Data Pipeline', 'Kafka', 'RabbitMQ',
    'Apache Spark', 'Hadoop', 'Airflow', 'dbt', 'Snowflake',
    'BigQuery', 'Looker', 'Tableau', 'Power BI',
  ],
  project: [
    'Jira', 'Confluence', 'Asana', 'Trello', 'Notion',
    'Linear', 'GitHub Projects', 'Slack', 'Teams',
  ],
}

const ROLE_PATTERNS: Record<string, string[]> = {
  'Software Engineer': [
    'software engineer', 'software developer', 'full stack', 'fullstack',
    'backend engineer', 'frontend engineer', 'platform engineer',
  ],
  'Data Scientist': [
    'data scientist', 'machine learning engineer', 'ml engineer',
    'data analyst', 'research scientist', 'ai engineer',
  ],
  'Product Manager': [
    'product manager', 'product owner', 'product lead', 'pm',
  ],
  'DevOps Engineer': [
    'devops engineer', 'sre', 'site reliability', 'infrastructure engineer',
    'cloud engineer', 'platform engineer',
  ],
  'UX Designer': [
    'ux designer', 'user experience', 'product designer', 'ui/ux',
    'interaction designer',
  ],
  'Project Manager': [
    'project manager', 'program manager', 'scrum master',
    'delivery manager',
  ],
  'Marketing Manager': [
    'marketing manager', 'digital marketing', 'growth marketer',
    'content marketing', 'brand manager',
  ],
  'Sales Manager': [
    'sales manager', 'account executive', 'business development',
    'account manager', 'sales lead',
  ],
  'HR Manager': [
    'human resources', 'hr manager', 'talent acquisition',
    'people operations', 'recruiter',
  ],
  'Financial Analyst': [
    'financial analyst', 'finance manager', 'accountant',
    'controller', 'fp&a',
  ],
  'Cybersecurity Analyst': [
    'cybersecurity', 'security analyst', 'information security',
    'infosec', 'penetration tester',
  ],
  'Business Analyst': [
    'business analyst', 'systems analyst', 'data analyst',
    'requirements analyst',
  ],
}

const SENIORITY_KEYWORDS: Record<string, string[]> = {
  entry: ['junior', 'entry level', 'entry-level', 'associate', 'intern', 'trainee', 'graduate', 'staff'],
  mid: ['mid level', 'mid-level', 'intermediate', 'software engineer', 'developer', 'specialist', 'analyst'],
  senior: ['senior', 'sr.', 'sr ', 'lead', 'principal', 'staff engineer', 'architect'],
  lead: ['lead', 'tech lead', 'team lead', 'engineering manager', 'director'],
  executive: ['vp', 'vice president', 'chief', 'cto', 'ceo', 'cfo', 'coo', 'head of', 'director of'],
}

const INDUSTRY_KEYWORDS: Record<string, string[]> = {
  Technology: ['saas', 'tech', 'software', 'platform', 'cloud', 'digital', 'api', 'developer tools'],
  Finance: ['fintech', 'banking', 'investment', 'financial', 'trading', 'payments', 'insurance', 'capital'],
  Healthcare: ['healthtech', 'healthcare', 'medical', 'clinical', 'hospital', 'pharma', 'biotech', 'telemedicine'],
  Ecommerce: ['ecommerce', 'e-commerce', 'retail', 'marketplace', 'shop', 'store', 'consumer'],
  Education: ['edtech', 'education', 'learning', 'school', 'university', 'training', 'lms'],
  Enterprise: ['enterprise', 'b2b', 'corporate', 'business solutions', 'consulting'],
  Gaming: ['gaming', 'game', 'entertainment', 'interactive', 'metaverse', 'vr', 'ar'],
  'Non-Profit': ['nonprofit', 'non-profit', 'ngo', 'social impact', 'charity', 'foundation'],
}

const CRITICAL_ROLE_SKILLS: Record<string, string[]> = {
  'Software Engineer': ['JavaScript', 'Python', 'Git', 'REST API', 'SQL', 'Docker'],
  'Data Scientist': ['Python', 'SQL', 'Machine Learning', 'Pandas', 'Statistics'],
  'Product Manager': ['Agile', 'User Research', 'Roadmap', 'Stakeholder Management', 'Analytics'],
  'DevOps Engineer': ['Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Terraform', 'Linux'],
  'UX Designer': ['Figma', 'User Research', 'Wireframing', 'Prototyping', 'Usability Testing'],
  'Project Manager': ['Agile', 'Scrum', 'Jira', 'Risk Management', 'Stakeholder Management'],
  'Cybersecurity Analyst': ['Network Security', 'Penetration Testing', 'SIEM', 'Incident Response', 'Compliance'],
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s+/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractAllResumeText(resume: Resume): string {
  const parts: string[] = [
    resume.summary || '',
    resume.personal_info.professional_title || '',
    ...resume.experience.map((e: Experience) =>
      `${e.position} ${e.company} ${e.description} ${e.highlights.join(' ')}`
    ),
    ...resume.education.map((e) => `${e.degree} ${e.field_of_study} ${e.institution} ${e.highlights.join(' ')}`),
    ...resume.skills.map((s: Skill) => s.name),
    ...resume.projects.map((p: Project) =>
      `${p.name} ${p.description} ${p.technologies.join(' ')} ${p.highlights.join(' ')}`
    ),
    ...resume.certifications.map((c) => `${c.name} ${c.issuer}`),
  ]
  return normalizeText(parts.join(' '))
}

function getResumeSkillNames(resume: Resume): string[] {
  return resume.skills.map((s) => s.name.toLowerCase())
}

function getResumeTools(resume: Resume): string[] {
  const techs = resume.projects.flatMap((p) => p.technologies.map((t) => t.toLowerCase()))
  const skillNames = resume.skills.map((s) => s.name.toLowerCase())
  return [...new Set([...techs, ...skillNames])]
}

function tokenize(text: string): string[] {
  return normalizeText(text)
    .split(' ')
    .filter((w) => w.length > 2)
}

function extractPhrases(text: string): string[] {
  const normalized = normalizeText(text)
  const phrases: string[] = []

  // Multi-word skill detection
  const knownPhrases = [
    'machine learning', 'deep learning', 'natural language processing',
    'computer vision', 'data science', 'software engineering',
    'web development', 'mobile development', 'cloud computing',
    'project management', 'product management', 'user experience',
    'user interface', 'quality assurance', 'continuous integration',
    'continuous deployment', 'micro services', 'microservices',
    'rest api', 'restful api', 'graphql', 'full stack', 'fullstack',
    'front end', 'backend', 'site reliability', 'information security',
    'penetration testing', 'agile methodology', 'scrum methodology',
    'test driven', 'code review', 'technical debt', 'design patterns',
    'data pipeline', 'data warehouse', 'business intelligence',
    'cross functional', 'stakeholder management', 'risk management',
    'change management', 'incident response', 'disaster recovery',
    'load balancing', 'service mesh', 'api gateway', 'event driven',
    'version control', 'dependency injection', 'object oriented',
    'functional programming', 'responsive design', 'progressive web',
    'single page', 'server side', 'client side',
  ]

  for (const phrase of knownPhrases) {
    if (normalized.includes(phrase)) {
      phrases.push(phrase)
    }
  }

  return phrases
}

// ─── Main Functions ─────────────────────────────────────────────────────────

export function extractKeywords(jd: string) {
  const normalized = normalizeText(jd)
  const tokens = tokenize(jd)
  const phrases = extractPhrases(jd)

  const hardSkills: string[] = []
  const softSkills: string[] = []
  const tools: string[] = []
  const frameworks: string[] = []
  const certifications: string[] = []
  const keywords: string[] = []

  // Match against skills database
  for (const [category, skills] of Object.entries(SKILLS_DATABASE)) {
    for (const skill of skills) {
      const skillLower = skill.toLowerCase()
      if (normalized.includes(skillLower) || tokens.includes(skillLower)) {
        if (category === 'soft') {
          softSkills.push(skill)
        } else if (category === 'programming') {
          hardSkills.push(skill)
        } else if (['frontend', 'backend', 'mobile', 'testing'].includes(category)) {
          frameworks.push(skill)
        } else if (['cloud', 'devops', 'design', 'project', 'security', 'data'].includes(category)) {
          tools.push(skill)
        } else {
          hardSkills.push(skill)
        }
      }
    }
  }

  // Certification patterns
  const certPatterns = [
    /aws certified [\w\s]+/gi,
    /google cloud [\w\s]+/gi,
    /azure [\w\s]*certified/gi,
    /pmp[\s,]/gi,
    /cissp[\s,]/gi,
    /comptia [\w\s]+/gi,
    /certified[\w\s]+/gi,
    /ckad[\s,]/gi,
    /cka[\s,]/gi,
    /ccna[\s,]/gi,
  ]

  for (const pattern of certPatterns) {
    const matches = normalized.match(pattern)
    if (matches) {
      certifications.push(...matches.map((m) => m.trim()))
    }
  }

  // Add detected phrases
  keywords.push(...phrases)

  // Add unique tokens that appear multiple times (indicates importance)
  const tokenFreq = new Map<string, number>()
  for (const token of tokens) {
    tokenFreq.set(token, (tokenFreq.get(token) || 0) + 1)
  }
  for (const [token, count] of tokenFreq) {
    if (count >= 2 && !keywords.includes(token)) {
      keywords.push(token)
    }
  }

  return {
    hardSkills: [...new Set(hardSkills)],
    softSkills: [...new Set(softSkills)],
    tools: [...new Set(tools)],
    frameworks: [...new Set(frameworks)],
    certifications: [...new Set(certifications)],
    keywords: [...new Set(keywords)],
  }
}

export function detectJobContext(jd: string): {
  role: string
  seniority: 'entry' | 'mid' | 'senior' | 'lead' | 'executive'
  industry: string
  remote: boolean
  type: 'full-time' | 'part-time' | 'contract' | 'internship'
} {
  const normalized = normalizeText(jd)

  // Detect role
  let role = 'Unknown Role'
  let bestRoleScore = 0
  for (const [roleName, patterns] of Object.entries(ROLE_PATTERNS)) {
    let score = 0
    for (const pattern of patterns) {
      if (normalized.includes(pattern)) {
        score += pattern.length
      }
    }
    if (score > bestRoleScore) {
      bestRoleScore = score
      role = roleName
    }
  }

  // Detect seniority
  let seniority: 'entry' | 'mid' | 'senior' | 'lead' | 'executive' = 'mid'
  let bestSeniorityScore = 0
  for (const [level, keywords] of Object.entries(SENIORITY_KEYWORDS)) {
    let score = 0
    for (const kw of keywords) {
      if (normalized.includes(kw)) {
        score += kw.length
      }
    }
    if (score > bestSeniorityScore) {
      bestSeniorityScore = score
      seniority = level as typeof seniority
    }
  }

  // Detect industry
  let industry = 'Technology'
  let bestIndustryScore = 0
  for (const [indName, keywords] of Object.entries(INDUSTRY_KEYWORDS)) {
    let score = 0
    for (const kw of keywords) {
      if (normalized.includes(kw)) {
        score += kw.length
      }
    }
    if (score > bestIndustryScore) {
      bestIndustryScore = score
      industry = indName
    }
  }

  // Detect remote
  const remote = /\b(remote|work from home|wfh|distributed|anywhere|telecommute)\b/i.test(jd)

  // Detect job type
  let type: 'full-time' | 'part-time' | 'contract' | 'internship' = 'full-time'
  if (/\b(part.time|part time)\b/i.test(jd)) type = 'part-time'
  else if (/\b(contract|contractor|freelance|1099|c2c)\b/i.test(jd)) type = 'contract'
  else if (/\b(intern|internship|co-op|coop)\b/i.test(jd)) type = 'internship'

  return { role, seniority, industry, remote, type }
}

export function matchResumeToJD(resume: Resume, jobDescription: string): JDMatchResult {
  const jdKeywords = extractKeywords(jobDescription)
  const resumeText = extractAllResumeText(resume)
  const resumeSkills = getResumeSkillNames(resume)
  const resumeTools = getResumeTools(resume)
  const jobContext = detectJobContext(jobDescription)

  const allJDKeywords = [
    ...jdKeywords.hardSkills,
    ...jdKeywords.softSkills,
    ...jdKeywords.tools,
    ...jdKeywords.frameworks,
    ...jdKeywords.keywords,
  ]

  // Build keyword matches
  const keywordMatches: KeywordMatch[] = []
  const missingKeywords: string[] = []

  const categorizeKeyword = (keyword: string): KeywordMatch['category'] => {
    const kw = keyword.toLowerCase()
    if (jdKeywords.softSkills.some((s) => s.toLowerCase() === kw)) return 'soft-skill'
    if (jdKeywords.tools.some((t) => t.toLowerCase() === kw)) return 'tool'
    if (jdKeywords.frameworks.some((f) => f.toLowerCase() === kw)) return 'framework'
    if (jdKeywords.certifications.some((c) => c.toLowerCase() === kw)) return 'certification'
    if (Object.values(INDUSTRY_KEYWORDS).flat().some((i) => i === kw)) return 'industry'
    return 'skill'
  }

  const determineImportance = (
    keyword: string,
    role: string
  ): KeywordMatch['importance'] => {
    const criticalSkills = CRITICAL_ROLE_SKILLS[role] || []
    if (criticalSkills.some((s) => s.toLowerCase() === keyword.toLowerCase())) {
      return 'critical'
    }
    if (jdKeywords.hardSkills.some((s) => s.toLowerCase() === keyword.toLowerCase())) {
      return 'important'
    }
    return 'nice-to-have'
  }

  for (const keyword of allJDKeywords) {
    const kwLower = keyword.toLowerCase()
    const inResume =
      resumeText.includes(kwLower) ||
      resumeSkills.some((s) => s.includes(kwLower) || kwLower.includes(s)) ||
      resumeTools.some((t) => t.includes(kwLower) || kwLower.includes(t))

    const category = categorizeKeyword(keyword)
    const importance = determineImportance(keyword, jobContext.role)

    let suggestedPlacement: string | undefined
    if (!inResume) {
      if (category === 'skill' || category === 'tool' || category === 'framework') {
        suggestedPlacement = 'Skills section'
      } else if (category === 'soft-skill') {
        suggestedPlacement = 'Summary or Experience highlights'
      } else if (category === 'certification') {
        suggestedPlacement = 'Certifications section'
      }
    }

    keywordMatches.push({
      keyword,
      found: inResume,
      importance,
      category,
      inResume,
      suggestedPlacement,
    })

    if (!inResume) {
      missingKeywords.push(keyword)
    }
  }

  // Skills gap analysis
  const skillsGap: SkillsGap = {
    mustHave: missingKeywords.filter((kw) =>
      keywordMatches.some((km) => km.keyword === kw && km.importance === 'critical')
    ),
    niceToHave: missingKeywords.filter((kw) =>
      keywordMatches.some((km) => km.keyword === kw && km.importance !== 'critical')
    ),
    overQualified: resumeSkills.filter((s) =>
      !allJDKeywords.some((k) => k.toLowerCase() === s.toLowerCase())
    ).slice(0, 5),
  }

  // Generate tailoring suggestions
  const tailoringSuggestions = generateTailoringSuggestions(
    resume,
    jobDescription,
    keywordMatches,
    missingKeywords,
    jobContext
  )

  // Generate optimized bullets
  const optimizedBullets = generateOptimizedBullets(
    resume.experience,
    jobDescription,
    jobContext.role
  )

  // Generate optimized summary
  const optimizedSummary = generateOptimizedSummary(resume, jobContext, missingKeywords)

  // Calculate overall score
  const totalKeywords = keywordMatches.length || 1
  const foundKeywords = keywordMatches.filter((km) => km.found).length
  const criticalFound = keywordMatches.filter(
    (km) => km.importance === 'critical' && km.found
  ).length
  const criticalTotal = keywordMatches.filter((km) => km.importance === 'critical').length || 1

  const keywordScore = (foundKeywords / totalKeywords) * 40
  const criticalScore = (criticalFound / criticalTotal) * 30
  const skillsScore =
    resume.skills.length > 0
      ? Math.min(15, (resume.skills.length / Math.max(allJDKeywords.length, 1)) * 15)
      : 0
  const experienceScore =
    resume.experience.length > 0
      ? Math.min(15, resume.experience.length * 3 + (resume.experience.some((e) => e.highlights.length > 0) ? 5 : 0))
      : 0

  const overallScore = Math.round(
    Math.min(100, keywordScore + criticalScore + skillsScore + experienceScore)
  )

  // ATS compatibility
  const atsCompatibility = Math.round(
    (keywordScore / 40) * 50 +
    (skillsScore / 15) * 25 +
    (resume.summary.length > 50 ? 12.5 : 0) +
    (resume.experience.length > 0 ? 12.5 : 0)
  )

  return {
    overallScore,
    keywordMatches,
    missingKeywords,
    skillsGap,
    tailoringSuggestions,
    optimizedSummary,
    optimizedBullets,
    atsCompatibility: Math.min(100, atsCompatibility),
    roleDetected: jobContext.role,
    seniorityDetected: jobContext.seniority,
    industryDetected: jobContext.industry,
  }
}

function generateTailoringSuggestions(
  resume: Resume,
  jd: string,
  keywordMatches: KeywordMatch[],
  missingKeywords: string[],
  jobContext: ReturnType<typeof detectJobContext>
): TailoringSuggestion[] {
  const suggestions: TailoringSuggestion[] = []
  const missingCritical = missingKeywords.filter((kw) =>
    keywordMatches.some((km) => km.keyword === kw && km.importance === 'critical')
  )
  const missingImportant = missingKeywords.filter((kw) =>
    keywordMatches.some((km) => km.keyword === kw && km.importance === 'important')
  )

  // Summary suggestions
  if (!resume.summary || resume.summary.length < 50) {
    suggestions.push({
      section: 'summary',
      action: 'modify',
      priority: 'high',
      current: resume.summary || '(empty)',
      suggested: `Results-driven ${jobContext.role} with expertise in ${missingCritical.slice(0, 3).join(', ') || 'relevant technologies'}. Proven track record of delivering high-impact solutions in ${jobContext.industry} environments.`,
      reason: 'A tailored summary highlighting role-relevant skills improves ATS matching and recruiter engagement.',
    })
  }

  // Skills suggestions
  if (missingCritical.length > 0) {
    suggestions.push({
      section: 'skills',
      action: 'add',
      priority: 'high',
      suggested: `Add these critical skills: ${missingCritical.join(', ')}`,
      reason: `These skills are explicitly required for the ${jobContext.role} position. Missing them may cause ATS rejection.`,
    })
  }

  if (missingImportant.length > 0) {
    suggestions.push({
      section: 'skills',
      action: 'add',
      priority: 'medium',
      suggested: `Consider adding: ${missingImportant.slice(0, 5).join(', ')}`,
      reason: 'These skills appear frequently in the job description and would strengthen your application.',
    })
  }

  // Experience suggestions
  const weakBullets = resume.experience
    .flatMap((e) => e.highlights)
    .filter((h) => /^(responsible for|helped with|worked on|assisted)/i.test(h))

  if (weakBullets.length > 0) {
    suggestions.push({
      section: 'experience',
      action: 'modify',
      priority: 'medium',
      current: weakBullets[0],
      suggested: 'Replace weak action verbs with strong, quantified accomplishments.',
      reason: 'Action-oriented bullets with metrics demonstrate impact more effectively.',
    })
  }

  // Project suggestions
  const projectTechs = resume.projects.flatMap((p) => p.technologies.map((t) => t.toLowerCase()))
  const missingProjectTechs = missingCritical.filter((kw) =>
    !projectTechs.some((t) => t.includes(kw.toLowerCase()))
  )

  if (missingProjectTechs.length > 0 && resume.projects.length > 0) {
    suggestions.push({
      section: 'projects',
      action: 'modify',
      priority: 'medium',
      suggested: `Highlight projects using: ${missingProjectTechs.join(', ')}`,
      reason: 'Project experience with target technologies demonstrates practical application.',
    })
  }

  return suggestions
}

export function generateOptimizedBullets(
  experience: Experience[],
  jd: string,
  role: string
): OptimizedBullet[] {
  const optimizedBullets: OptimizedBullet[] = []
  const jdNormalized = normalizeText(jd)
  const criticalSkills = CRITICAL_ROLE_SKILLS[role] || []

  for (const exp of experience) {
    for (const bullet of exp.highlights) {
      if (!bullet || bullet.trim().length === 0) continue

      const bulletLower = bullet.toLowerCase()
      let optimized = bullet
      const changes: string[] = []
      const keywordAdded: string[] = []

      // Replace weak starters
      const weakStarters: Record<string, string> = {
        'responsible for': 'Led',
        'helped with': 'Contributed to',
        'worked on': 'Developed',
        'assisted with': 'Supported',
        'was involved in': 'Participated in',
        'part of': 'Contributed to',
      }

      for (const [weak, strong] of Object.entries(weakStarters)) {
        if (bulletLower.startsWith(weak)) {
          optimized = strong + bullet.slice(weak.length)
          changes.push(`Replaced "${weak}" with "${strong}"`)
          break
        }
      }

      // Add missing critical keywords if naturally fitting
      for (const skill of criticalSkills) {
        const skillLower = skill.toLowerCase()
        if (
          !bulletLower.includes(skillLower) &&
          jdNormalized.includes(skillLower) &&
          optimized.split(' ').length < 35
        ) {
          const insertions = [
            `using ${skill}`,
            `with ${skill}`,
            `leveraging ${skill}`,
          ]
          const insertion = insertions[0]
          if (!optimized.endsWith('.')) {
            optimized = `${optimized.trimEnd()}, ${insertion}`
          } else {
            optimized = `${optimized.trimEnd().slice(0, -1)}, ${insertion}.`
          }
          changes.push(`Added keyword "${skill}"`)
          keywordAdded.push(skill)
          break
        }
      }

      // Add quantification placeholder if missing
      if (!/\d+/.test(optimized)) {
        const impactVerbs = /\b(increased|decreased|improved|reduced|grew|saved|generated|delivered|managed|led)\b/i
        const match = optimized.match(impactVerbs)
        if (match) {
          const insertPoint = optimized.indexOf(match[0]) + match[0].length
          optimized =
            optimized.slice(0, insertPoint) + ' by [X%/$X]' + optimized.slice(insertPoint)
          changes.push('Added quantification placeholder')
        }
      }

      if (optimized !== bullet) {
        const originalScore = scoreBulletQuick(bullet)
        const optimizedScore = scoreBulletQuick(optimized)
        optimizedBullets.push({
          originalBullet: bullet,
          optimizedBullet: optimized,
          changes,
          keywordAdded,
          scoreImprovement: Math.max(0, optimizedScore - originalScore),
        })
      }
    }
  }

  return optimizedBullets.sort((a, b) => b.scoreImprovement - a.scoreImprovement).slice(0, 10)
}

function scoreBulletQuick(bullet: string): number {
  let score = 0
  const lower = bullet.toLowerCase()

  // Strong verb
  const strongVerbs = [
    'led', 'managed', 'developed', 'designed', 'implemented', 'architected',
    'optimized', 'automated', 'scaled', 'delivered', 'launched', 'built',
    'created', 'engineered', 'spearheaded', 'championed', 'orchestrated',
  ]
  if (strongVerbs.some((v) => lower.startsWith(v))) score += 25

  // Quantification
  if (/\d+/.test(bullet)) score += 25

  // Impact words
  const impactWords = ['revenue', 'cost', 'performance', 'efficiency', 'growth', 'improvement', 'reduction']
  if (impactWords.some((w) => lower.includes(w))) score += 20

  // Length check
  const words = bullet.split(/\s+/).length
  if (words >= 10 && words <= 30) score += 15

  // Action-result structure
  if (/resulting in|leading to|which resulted/i.test(bullet)) score += 15

  return Math.min(100, score)
}

function generateOptimizedSummary(
  resume: Resume,
  jobContext: ReturnType<typeof detectJobContext>,
  missingKeywords: string[]
): string {
  const title = resume.personal_info.professional_title || jobContext.role
  const yearsExp = resume.experience.length > 0 ? `${resume.experience.length}+` : ''
  const topSkills = resume.skills
    .slice(0, 5)
    .map((s) => s.name)
    .join(', ')
  const relevantMissing = missingKeywords.slice(0, 3).join(', ')

  const seniorityLabel =
    jobContext.seniority === 'senior' || jobContext.seniority === 'lead'
      ? 'Senior'
      : jobContext.seniority === 'entry'
      ? 'Motivated'
      : 'Experienced'

  if (relevantMissing) {
    return `${seniorityLabel} ${title} with ${yearsExp} years of experience in ${jobContext.industry}. Proficient in ${topSkills}. Eager to leverage expertise in ${relevantMissing} to drive ${jobContext.industry.toLowerCase()} solutions. Proven track record of delivering high-quality results in collaborative, fast-paced environments.`
  }

  return `${seniorityLabel} ${title} with ${yearsExp} years of experience in ${jobContext.industry}. Proficient in ${topSkills}. Passionate about building impactful solutions and driving continuous improvement in ${jobContext.industry.toLowerCase()} environments.`
}

export function autoTailorResume(
  resume: Resume,
  jd: string
): {
  tailoredResume: Resume
  changes: TailoringSuggestion[]
  scoreImprovement: { before: number; after: number }
} {
  const beforeResult = matchResumeToJD(resume, jd)
  const jobContext = detectJobContext(jd)
  const jdKeywords = extractKeywords(jd)

  // Deep clone the resume
  const tailoredResume: Resume = JSON.parse(JSON.stringify(resume))

  // Update summary
  const missingKeywords = beforeResult.missingKeywords
  const relevantMissing = missingKeywords.filter((kw) =>
    beforeResult.keywordMatches.some(
      (km) => km.keyword === kw && (km.importance === 'critical' || km.importance === 'important')
    )
  )

  if (relevantMissing.length > 0 || !tailoredResume.summary || tailoredResume.summary.length < 50) {
    tailoredResume.summary = generateOptimizedSummary(tailoredResume, jobContext, relevantMissing)
  }

  // Add missing critical skills
  const existingSkillNames = tailoredResume.skills.map((s) => s.name.toLowerCase())
  const missingCritical = missingKeywords.filter((kw) =>
    beforeResult.keywordMatches.some((km) => km.keyword === kw && km.importance === 'critical')
  )

  for (const skill of missingCritical) {
    if (!existingSkillNames.some((s) => s.includes(skill.toLowerCase()))) {
      const category = beforeResult.keywordMatches.find((km) => km.keyword === skill)?.category || 'skill'
      tailoredResume.skills.push({
        id: Math.random().toString(36).substring(2, 15),
        name: skill,
        category: category === 'tool' ? 'Tools' : category === 'framework' ? 'Frameworks' : 'Technical',
        proficiency: 'intermediate',
      })
    }
  }

  // Add missing important skills
  const missingImportant = missingKeywords.filter((kw) =>
    beforeResult.keywordMatches.some((km) => km.keyword === kw && km.importance === 'important')
  )

  for (const skill of missingImportant.slice(0, 3)) {
    if (!existingSkillNames.some((s) => s.includes(skill.toLowerCase()))) {
      tailoredResume.skills.push({
        id: Math.random().toString(36).substring(2, 15),
        name: skill,
        category: 'Technical',
        proficiency: 'intermediate',
      })
    }
  }

  // Optimize experience bullets
  for (const exp of tailoredResume.experience) {
    const newHighlights: string[] = []
    for (const bullet of exp.highlights) {
      if (!bullet || bullet.trim().length === 0) {
        newHighlights.push(bullet)
        continue
      }
      let optimized = bullet
      const bulletLower = bullet.toLowerCase()

      // Replace weak starters
      const weakStarters: Record<string, string> = {
        'responsible for': 'Led',
        'helped with': 'Contributed to',
        'worked on': 'Developed',
        'assisted with': 'Supported',
      }

      for (const [weak, strong] of Object.entries(weakStarters)) {
        if (bulletLower.startsWith(weak)) {
          optimized = strong + bullet.slice(weak.length)
          break
        }
      }

      // Add a critical keyword if not present
      for (const skill of missingCritical.slice(0, 2)) {
        const skillLower = skill.toLowerCase()
        if (
          !optimized.toLowerCase().includes(skillLower) &&
          optimized.split(' ').length < 30
        ) {
          if (!optimized.endsWith('.')) {
            optimized = `${optimized.trimEnd()}, leveraging ${skill}`
          } else {
            optimized = `${optimized.trimEnd().slice(0, -1)}, leveraging ${skill}.`
          }
          break
        }
      }

      newHighlights.push(optimized)
    }
    exp.highlights = newHighlights
  }

  const afterResult = matchResumeToJD(tailoredResume, jd)

  return {
    tailoredResume,
    changes: beforeResult.tailoringSuggestions,
    scoreImprovement: {
      before: beforeResult.overallScore,
      after: afterResult.overallScore,
    },
  }
}
