export type TrendImpact = 'high' | 'medium' | 'low'

export type TrendCategory = 'formatting' | 'content' | 'strategy' | 'technology'

export interface ResumeTrend {
  id: string
  title: string
  description: string
  impact: TrendImpact
  category: TrendCategory
  actionItems: string[]
}

export const RESUME_TRENDS_2026: ResumeTrend[] = [
  {
    id: 'skills-first-formatting',
    title: 'Skills-First Formatting',
    description:
      'Lead with a dedicated skills section near the top of your resume. Recruiters spend 6-7 seconds on initial scans andATS systems prioritize keyword matching from structured skill blocks.',
    impact: 'high',
    category: 'formatting',
    actionItems: [
      'Place a skills section within the first third of your resume',
      'Group skills into logical categories (Languages, Frameworks, Tools, etc.)',
      'Mirror exact phrasing from the job description',
      'Separate proficiencies into tiers (Expert, Advanced, Familiar)',
      'Remove skills you cannot confidently discuss in an interview',
    ],
  },
  {
    id: 'quantified-impact-xyz',
    title: 'Quantified Impact (X-Y-Z Format)',
    description:
      'Google\'s X-Y-Z resume formula — "Accomplished [X] as measured by [Y], by doing [Z]" — has become the gold standard for writing accomplishment statements that demonstrate measurable value.',
    impact: 'high',
    category: 'content',
    actionItems: [
      'Start each bullet with a strong action verb',
      'Include at least one metric or number per bullet',
      'Follow the X-Y-Z structure: what you did, the result, and how',
      'Use percentages, dollar amounts, or time saved as quantifiers',
      'Benchmark against industry standards when exact numbers are unavailable',
    ],
  },
  {
    id: 'ai-augmented-skills',
    title: 'AI-Augmented Skills',
    description:
      'Demonstrating proficiency with AI tools and integrating AI into workflows is no longer optional. Employers expect candidates to leverage AI for productivity across nearly every role.',
    impact: 'high',
    category: 'technology',
    actionItems: [
      'List specific AI tools you have used (Copilot, ChatGPT, Midjourney, etc.)',
      'Frame AI usage in terms of productivity gains',
      'Mention experience with AI-powered features in your domain tools',
      'Highlight any custom prompt engineering or workflow automation',
      'Include AI ethics or governance awareness if relevant to your field',
    ],
  },
  {
    id: 'single-column-ats-safe',
    title: 'Single-Column ATS-Safe Layout',
    description:
      'Multi-column layouts, text boxes, and graphics still break most ATS parsers. A single-column, linear format ensures your content is read correctly and reaches hiring managers intact.',
    impact: 'high',
    category: 'formatting',
    actionItems: [
      'Use a single-column layout for all ATS-targeted submissions',
      'Avoid tables, columns, text boxes, and header/footer content',
      'Use standard section headings (Experience, Education, Skills)',
      'Submit in .docx format unless PDF is explicitly requested',
      'Test your resume through an ATS simulator before applying',
    ],
  },
  {
    id: 'value-proposition-summaries',
    title: 'Value Proposition Summaries',
    description:
      'The "Objective" statement is dead. Modern resumes open with a 2-3 line value proposition that states who you are, your strongest differentiator, and what value you bring to the employer.',
    impact: 'medium',
    category: 'content',
    actionItems: [
      'Replace any objective statement with a value proposition',
      'Keep it to 2-3 lines or 40-60 words',
      'Lead with your professional identity and years of experience',
      'Include one headline-grabbing achievement or differentiator',
      'Tailor the summary to each target role or company',
    ],
  },
  {
    id: 'deep-link-portfolios',
    title: 'Deep-Link Portfolios',
    description:
      'Hyperlink directly to live projects, deployed demos, published work, and GitHub repositories. Hiring managers want clickable proof of your capabilities.',
    impact: 'medium',
    category: 'strategy',
    actionItems: [
      'Add clickable links to deployed projects in your Projects section',
      'Include GitHub repository URLs for relevant code samples',
      'Link to published articles, patents, or speaking engagements',
      'Use descriptive link text instead of raw URLs',
      'Ensure all links open correctly and point to polished work',
    ],
  },
  {
    id: 'semantic-keywords',
    title: 'Semantic Keywords (Context Over Stuffing)',
    description:
      'Modern ATS and AI-powered screening tools understand contextual synonyms. Keyword stuffing triggers red flags. Use keywords naturally within accomplishment statements.',
    impact: 'medium',
    category: 'content',
    actionItems: [
      'Read the job description and identify core skill keywords',
      'Weave keywords into accomplishment bullets rather than listing them',
      'Use natural synonyms and related terms throughout',
      'Avoid repeating the same keyword more than 3-4 times',
      'Use an ATS keyword match tool to verify coverage',
    ],
  },
  {
    id: 'remote-hybrid-signals',
    title: 'Remote/Hybrid Work Signals',
    description:
      'With distributed work normalized, explicitly signaling remote collaboration experience gives you a competitive edge. Mention async tools, timezone management, and remote team leadership.',
    impact: 'medium',
    category: 'strategy',
    actionItems: [
      'Mention experience with distributed or remote teams',
      'List async collaboration tools (Slack, Notion, Linear, etc.)',
      'Highlight time-zone coordination or global team experience',
      'Reference remote-specific skills like self-management or documentation',
      'Include "Remote" or "Hybrid" alongside job locations where applicable',
    ],
  },
  {
    id: 'micro-credentials',
    title: 'Micro-Credentials & Certifications',
    description:
      'Short-form certifications, nanodegrees, and vendor badges carry significant weight. They demonstrate current skills and initiative in a way degrees alone cannot.',
    impact: 'medium',
    category: 'technology',
    actionItems: [
      'List certifications with issuance date and credential ID',
      'Prioritize certifications from recognized platforms (AWS, Google, Meta, etc.)',
      'Add links to verification pages when available',
      'Include in-progress certifications with expected completion date',
      'Group them under a dedicated Certifications section',
    ],
  },
  {
    id: 'two-page-sweet-spot',
    title: 'Two-Page Sweet Spot for Experienced',
    description:
      'For professionals with 8+ years of experience, a well-structured two-page resume outperforms a cramped one-pager. Hiring managers expect depth for senior roles.',
    impact: 'medium',
    category: 'formatting',
    actionItems: [
      'Use two pages if you have 8+ years of relevant experience',
      'Reserve the first page for your strongest, most relevant content',
      'Place supplementary roles and earlier experience on page two',
      'Ensure page breaks do not split sections awkwardly',
      'Keep every line earned — remove anything that does not add value',
    ],
  },
  {
    id: 'github-activity',
    title: 'GitHub & Open Source Activity',
    description:
      'For technical roles, a curated GitHub profile with recent contributions, pinned repositories, and open-source work serves as a living portfolio that employers actively review.',
    impact: 'medium',
    category: 'strategy',
    actionItems: [
      'Pin 3-6 of your strongest repositories on your GitHub profile',
      'Write detailed README files for each pinned project',
      'Contribute to open-source projects to demonstrate collaboration',
      'Maintain consistent commit activity to show ongoing engagement',
      'Link your GitHub profile prominently in your contact section',
    ],
  },
  {
    id: 'ats-friendly-graphics',
    title: 'ATS-Friendly Visual Design',
    description:
      'Visual design still matters — but it must coexist with ATS compatibility. Use clean typography, consistent spacing, and visual hierarchy without relying on elements that break parsers.',
    impact: 'medium',
    category: 'formatting',
    actionItems: [
      'Use consistent heading hierarchy (H2 for sections, H3 for roles)',
      'Choose ATS-safe fonts like Inter, Calibri, or Arial',
      'Maintain consistent date formatting throughout',
      'Use bold for company names and job titles, not color or italics',
      'Keep margins between 0.5" and 1" for clean parsing',
    ],
  },
]

export function getTrendsByCategory(category: TrendCategory): ResumeTrend[] {
  return RESUME_TRENDS_2026.filter((trend) => trend.category === category)
}

export function getHighImpactTrends(): ResumeTrend[] {
  return RESUME_TRENDS_2026.filter((trend) => trend.impact === 'high')
}
