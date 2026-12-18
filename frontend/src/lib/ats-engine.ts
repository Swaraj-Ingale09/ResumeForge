import type { Resume, Experience, Education, Skill, Project, Certification } from '@/types'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ATSScore {
  overall: number
  breakdown: {
    keywordMatch: number
    skillsCoverage: number
    jobTitleAlignment: number
    experienceDepth: number
    quantifiedImpact: number
    formatting: number
    sectionStructure: number
    education: number
  }
  issues: ATSIssue[]
  suggestions: ATSSuggestion[]
}

export interface ATSIssue {
  severity: 'critical' | 'warning' | 'info'
  category: string
  message: string
}

export interface ATSSuggestion {
  category: string
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
}

export interface FormattingCheck {
  score: number
  issues: ATSIssue[]
  warnings: string[]
}

export interface QuantifiedImpactResult {
  score: number
  bulletsWithMetrics: number
  totalBullets: number
  suggestions: string[]
}

export interface BulletImprovement {
  original: string
  weak: string
  better: string
  best: string
}

export type RoleKeywordCategory =
  | 'technical'
  | 'leadership'
  | 'analytical'
  | 'communication'
  | 'industry'
  | 'soft'

export interface RoleKeywords {
  [role: string]: {
    keywords: string[]
    categories: Record<RoleKeywordCategory, string[]>
  }
}

export interface ATSSectionHeaders {
  required: string[]
  recommended: string[]
  avoided: string[]
  optional: string[]
}

export interface ActionVerbSet {
  leadership: string[]
  technical: string[]
  analytical: string[]
  creative: string[]
  communication: string[]
  achievement: string[]
}

// ─── Constants ────────────────────────────────────────────────────────────────

const WEIGHTS = {
  keywordMatch: 0.40,
  skillsCoverage: 0.15,
  jobTitleAlignment: 0.10,
  experienceDepth: 0.10,
  quantifiedImpact: 0.10,
  formatting: 0.05,
  sectionStructure: 0.05,
  education: 0.05,
} as const

// ─── Action Verbs ─────────────────────────────────────────────────────────────

export const ACTION_VERBS: ActionVerbSet = {
  leadership: [
    'Directed', 'Led', 'Managed', 'Supervised', 'Oversaw', 'Coordinated',
    'Mentored', 'Trained', 'Guided', 'Facilitated', 'Motivated', 'Inspired',
    'Spearheaded', 'Championed', 'Administered', 'Delegated', 'Governed',
    'Steered', 'Orchestrated', 'Headed', 'Pioneered', 'Spearheaded',
  ],
  technical: [
    'Developed', 'Engineered', 'Implemented', 'Designed', 'Architected',
    'Programmed', 'Debugged', 'Optimized', 'Automated', 'Integrated',
    'Deployed', 'Configured', 'Maintained', 'Refactored', 'Migrated',
    'Scaled', 'Built', 'Constructed', 'Coded', 'Programmed', 'Scripted',
    'Tested', 'Validated', 'Verified', 'Compiled', 'Assembled',
  ],
  analytical: [
    'Analyzed', 'Evaluated', 'Assessed', 'Investigated', 'Researched',
    'Identified', 'Diagnosed', 'Forecasted', 'Modeled', 'Quantified',
    'Measured', 'Audited', 'Benchmarked', 'Surveyed', 'Examined',
    'Interpreted', 'Synthesized', 'Compared', 'Contrasted', 'Mapped',
  ],
  creative: [
    'Created', 'Conceptualized', 'Invented', 'Innovated', 'Designed',
    'Illustrated', 'Composed', 'Crafted', 'Visualized', 'Envisioned',
    'Developed', 'Formulated', 'Devised', 'Originated', 'Imagined',
    'Produced', 'Generated', 'Curated', 'Styled', 'Drafted',
  ],
  communication: [
    'Presented', 'Communicated', 'Authored', 'Published', 'Negotiated',
    'Persuaded', 'Convinced', 'Advocated', 'Lobbied', 'Educated',
    'Informed', 'Reported', 'Documented', 'Translated', 'Simplified',
    'Clarified', 'Articulated', 'Captured', 'Conveyed', 'Expressed',
  ],
  achievement: [
    'Achieved', 'Exceeded', 'Surpassed', 'Outperformed', 'Delivered',
    'Accomplished', 'Attained', 'Realized', 'Completed', 'Secured',
    'Won', 'Earned', 'Generated', 'Increased', 'Improved', 'Reduced',
    'Streamlined', 'Accelerated', 'Maximized', 'Minimized', 'Eliminated',
  ],
}

// ─── Role Keywords ────────────────────────────────────────────────────────────

export const ROLE_KEYWORDS: RoleKeywords = {
  'software-engineer': {
    keywords: ['software', 'developer', 'programming', 'code', 'agile', 'scrum', 'git', 'api', 'microservices', 'cloud', 'devops'],
    categories: {
      technical: ['javascript', 'typescript', 'python', 'java', 'c++', 'react', 'node', 'aws', 'docker', 'kubernetes', 'sql', 'nosql', 'rest', 'graphql', 'ci/cd', 'git', 'linux', 'redis', 'mongodb', 'postgresql'],
      leadership: ['tech lead', 'code review', 'mentoring', 'architecture', 'sprint planning', 'stakeholder'],
      analytical: ['performance', 'optimization', 'profiling', 'debugging', 'testing', 'monitoring'],
      communication: ['documentation', 'technical writing', 'presentation', 'cross-functional'],
      industry: ['saas', 'fintech', 'healthtech', 'e-commerce', 'enterprise', 'startup'],
      soft: ['problem-solving', 'attention to detail', 'time management', 'collaboration'],
    },
  },
  'data-scientist': {
    keywords: ['data', 'machine learning', 'analytics', 'statistics', 'model', 'prediction', 'insights'],
    categories: {
      technical: ['python', 'r', 'sql', 'tensorflow', 'pytorch', 'scikit-learn', 'pandas', 'numpy', 'spark', 'hadoop', 'tableau', 'power bi', 'jupyter', 'docker', 'aws', 'gcp', 'azure'],
      leadership: ['project lead', 'team lead', 'mentoring', 'stakeholder management'],
      analytical: ['statistical analysis', 'regression', 'classification', 'clustering', 'a/b testing', 'hypothesis testing', 'feature engineering', 'data mining'],
      communication: ['data storytelling', 'visualization', 'presentation', 'reporting', 'executive summary'],
      industry: ['healthcare', 'finance', 'retail', 'marketing', 'technology', 'consulting'],
      soft: ['critical thinking', 'curiosity', 'attention to detail', 'problem-solving'],
    },
  },
  'product-manager': {
    keywords: ['product', 'strategy', 'roadmap', 'stakeholder', 'user', 'market', 'growth', 'metrics'],
    categories: {
      technical: ['jira', 'confluence', 'sql', 'analytics', 'figma', 'a/b testing', 'data analysis'],
      leadership: ['cross-functional', 'team leadership', 'product strategy', 'vision', 'prioritization', 'roadmap'],
      analytical: ['market research', 'competitive analysis', 'user research', 'data-driven', 'metrics', 'kpis', 'roi'],
      communication: ['presentation', 'storytelling', 'negotiation', 'influence', 'alignment', 'facilitation'],
      industry: ['saas', 'b2b', 'b2c', 'mobile', 'web', 'platform', 'marketplace', 'enterprise'],
      soft: ['empathy', 'decisiveness', 'adaptability', 'customer focus', 'strategic thinking'],
    },
  },
  'marketing-manager': {
    keywords: ['marketing', 'campaign', 'brand', 'digital', 'content', 'social', 'seo', 'sem', 'analytics'],
    categories: {
      technical: ['google analytics', 'hubspot', 'salesforce', 'seo', 'sem', 'google ads', 'facebook ads', 'mailchimp', 'hootsuite', 'semrush'],
      leadership: ['campaign management', 'team leadership', 'budget management', 'agency management'],
      analytical: ['roi analysis', 'conversion rates', 'a/b testing', 'customer segmentation', 'market research', 'competitive analysis'],
      communication: ['content strategy', 'copywriting', 'social media', 'email marketing', 'brand messaging', 'public relations'],
      industry: ['b2b', 'b2c', 'saas', 'ecommerce', 'retail', 'technology', 'consumer goods'],
      soft: ['creativity', 'adaptability', 'deadline management', 'consumer insight'],
    },
  },
  'financial-analyst': {
    keywords: ['finance', 'financial', 'analysis', 'modeling', 'forecasting', 'budget', 'reporting'],
    categories: {
      technical: ['excel', 'financial modeling', 'valuation', 'bloomberg', 'sql', 'python', 'r', 'tableau', 'power bi', 'sap', 'oracle'],
      leadership: ['team lead', 'project management', 'stakeholder management', 'mentoring'],
      analytical: ['financial analysis', 'variance analysis', 'trend analysis', 'risk assessment', 'due diligence', 'sensitivity analysis', 'scenario modeling'],
      communication: ['executive reporting', 'presentation', 'financial reporting', 'business writing'],
      industry: ['banking', 'investment', 'corporate finance', 'consulting', 'insurance', 'private equity', 'venture capital'],
      soft: ['attention to detail', 'analytical thinking', 'problem-solving', 'time management'],
    },
  },
  'hr-manager': {
    keywords: ['human resources', 'hr', 'recruitment', 'talent', 'employee', 'hiring', 'compliance'],
    categories: {
      technical: ['workday', 'bamboo hr', 'hris', 'ats', 'linkedin recruiter', 'glassdoor', 'indeed'],
      leadership: ['team management', 'employee relations', 'talent acquisition', 'performance management', 'succession planning'],
      analytical: ['workforce analytics', 'turnover analysis', 'compensation analysis', 'benchmarking', 'compliance auditing'],
      communication: ['employee engagement', 'conflict resolution', 'training', 'onboarding', 'benefits communication', 'policy writing'],
      industry: ['technology', 'healthcare', 'manufacturing', 'retail', 'financial services', 'consulting'],
      soft: ['empathy', 'discretion', 'interpersonal skills', 'conflict resolution', 'cultural sensitivity'],
    },
  },
  'project-manager': {
    keywords: ['project', 'management', 'agile', 'scrum', 'waterfall', 'timeline', 'budget', 'stakeholder'],
    categories: {
      technical: ['jira', 'asana', 'trello', 'microsoft project', 'smartsheet', 'confluence', 'slack', 'excel'],
      leadership: ['project leadership', 'team coordination', 'resource management', 'risk management', 'scope management', 'stakeholder management'],
      analytical: ['budget tracking', 'timeline management', 'risk assessment', 'quality assurance', 'performance metrics', 'kpi tracking'],
      communication: ['status reporting', 'facilitation', 'negotiation', 'conflict resolution', 'change management'],
      industry: ['it', 'construction', 'healthcare', 'finance', 'manufacturing', 'consulting', 'technology'],
      soft: ['organization', 'problem-solving', 'adaptability', 'leadership', 'time management'],
    },
  },
  'ux-designer': {
    keywords: ['ux', 'user experience', 'design', 'research', 'wireframe', 'prototype', 'usability'],
    categories: {
      technical: ['figma', 'sketch', 'adobe xd', 'invision', 'zeplin', 'maze', 'hotjar', 'usertesting', 'axure', 'balsamiq'],
      leadership: ['design lead', 'design thinking', 'workshop facilitation', 'mentoring', 'design system'],
      analytical: ['user research', 'usability testing', 'a/b testing', 'analytics', 'heat maps', 'user journeys', 'personas'],
      communication: ['design presentation', 'stakeholder communication', 'user interviews', 'design documentation', 'prototyping'],
      industry: ['technology', 'healthcare', 'finance', 'ecommerce', 'education', 'mobile', 'web'],
      soft: ['empathy', 'creativity', 'attention to detail', 'problem-solving', 'visual thinking'],
    },
  },
  'sales-manager': {
    keywords: ['sales', 'revenue', 'client', 'customer', 'quota', 'pipeline', 'negotiation', 'closing'],
    categories: {
      technical: ['salesforce', 'crm', 'hubspot', 'linkedin sales navigator', 'zoominfo', 'outreach', 'gmail', 'excel'],
      leadership: ['sales leadership', 'team management', 'coaching', 'mentoring', 'quota management', 'territory planning'],
      analytical: ['pipeline analysis', 'forecasting', 'win rate analysis', 'conversion analysis', 'market analysis', 'pricing strategy'],
      communication: ['negotiation', 'presentation', 'cold calling', 'email outreach', 'relationship building', 'objection handling'],
      industry: ['saas', 'technology', 'pharmaceutical', 'medical devices', 'consulting', 'financial services', 'manufacturing'],
      soft: ['resilience', 'persuasion', 'time management', 'adaptability', 'customer focus'],
    },
  },
  'business-analyst': {
    keywords: ['business analysis', 'requirements', 'process', 'stakeholder', 'documentation', 'analysis', 'solution'],
    categories: {
      technical: ['sql', 'excel', 'power bi', 'tableau', 'jira', 'confluence', 'visio', 'bpml', 'xml', 'json'],
      leadership: ['workshop facilitation', 'stakeholder management', 'change management', 'project leadership'],
      analytical: ['requirements gathering', 'gap analysis', 'process mapping', 'data analysis', 'cost-benefit analysis', 'feasibility study'],
      communication: ['business writing', 'presentation', 'documentation', 'user stories', 'use cases', 'facilitation'],
      industry: ['technology', 'finance', 'healthcare', 'insurance', 'retail', 'manufacturing', 'consulting'],
      soft: ['critical thinking', 'problem-solving', 'attention to detail', 'adaptability', 'interpersonal skills'],
    },
  },
  'devops-engineer': {
    keywords: ['devops', 'ci/cd', 'infrastructure', 'cloud', 'automation', 'deployment', 'monitoring', 'reliability'],
    categories: {
      technical: ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'ansible', 'jenkins', 'gitlab ci', 'prometheus', 'grafana', 'linux', 'bash', 'python', 'ansible', 'puppet', 'chef'],
      leadership: ['incident management', 'on-call leadership', 'runbook development', 'team mentoring'],
      analytical: ['performance monitoring', 'capacity planning', 'cost optimization', 'incident analysis', 'post-mortem'],
      communication: ['documentation', 'runbook writing', 'incident communication', 'status reporting'],
      industry: ['technology', 'saas', 'fintech', 'healthtech', 'enterprise', 'startup'],
      soft: ['problem-solving', 'calm under pressure', 'attention to detail', 'continuous learning'],
    },
  },
  'content-writer': {
    keywords: ['content', 'writing', 'copy', 'editorial', 'seo', 'blog', 'article', 'copywriting'],
    categories: {
      technical: ['wordpress', 'seo tools', 'google analytics', 'semrush', 'ahrefs', 'grammarly', 'copyscape', 'cms'],
      leadership: ['content strategy', 'editorial calendar', 'team management', 'freelancer management'],
      analytical: ['seo analysis', 'content performance', 'analytics', 'keyword research', 'competitor analysis'],
      communication: ['copywriting', 'editing', 'proofreading', 'storytelling', 'brand voice', 'technical writing'],
      industry: ['technology', 'healthcare', 'finance', 'marketing', 'media', 'education', 'ecommerce'],
      soft: ['creativity', 'attention to detail', 'time management', 'adaptability', 'research skills'],
    },
  },
  'operations-manager': {
    keywords: ['operations', 'process', 'efficiency', 'supply chain', 'logistics', 'inventory', 'optimization'],
    categories: {
      technical: ['erp systems', 'sap', 'oracle', 'excel', 'tableau', 'power bi', 'sql', 'lean tools'],
      leadership: ['operations leadership', 'team management', 'vendor management', 'change management', 'continuous improvement'],
      analytical: ['process analysis', 'cost analysis', 'performance metrics', 'kpi tracking', 'forecasting', 'demand planning'],
      communication: ['reporting', 'presentation', 'negotiation', 'cross-functional communication', 'procedure documentation'],
      industry: ['manufacturing', 'logistics', 'retail', 'healthcare', 'technology', 'food service', 'construction'],
      soft: ['problem-solving', 'organization', 'leadership', 'decision-making', 'adaptability'],
    },
  },
  'customer-success-manager': {
    keywords: ['customer success', 'retention', 'onboarding', 'adoption', 'renewal', 'satisfaction', 'relationship'],
    categories: {
      technical: ['crm', 'salesforce', 'gainsight', 'intercom', 'zendesk', 'hubspot', 'jira', 'slack'],
      leadership: ['customer advocacy', 'team mentoring', 'process improvement', 'escalation management'],
      analytical: ['health scoring', 'churn analysis', 'usage analytics', 'nps analysis', 'revenue forecasting'],
      communication: ['relationship building', 'presentation', 'training', 'quarterly reviews', 'executive communication'],
      industry: ['saas', 'technology', 'b2b', 'enterprise', 'cloud', 'platform'],
      soft: ['empathy', 'patience', 'problem-solving', 'proactive', 'customer focus'],
    },
  },
  'quality-assurance': {
    keywords: ['quality', 'testing', 'qa', 'automation', 'defect', 'validation', 'verification', 'compliance'],
    categories: {
      technical: ['selenium', 'cypress', 'jest', 'pytest', 'junit', 'postman', 'jira', 'testrail', 'sql', 'api testing', 'performance testing'],
      leadership: ['test strategy', 'team lead', 'process improvement', 'mentoring', 'quality standards'],
      analytical: ['defect analysis', 'root cause analysis', 'test coverage', 'risk-based testing', 'metrics analysis'],
      communication: ['bug reporting', 'test documentation', 'stakeholder communication', 'quality reporting'],
      industry: ['technology', 'healthcare', 'finance', 'manufacturing', 'automotive', 'pharmaceutical'],
      soft: ['attention to detail', 'patience', 'analytical thinking', 'problem-solving'],
    },
  },
  'consultant': {
    keywords: ['consulting', 'advisory', 'strategy', 'transformation', 'client', 'solution', 'engagement'],
    categories: {
      technical: ['powerpoint', 'excel', 'sql', 'tableau', 'salesforce', 'process mapping', 'frameworks'],
      leadership: ['engagement management', 'client relationship', 'team leadership', 'business development', 'mentoring'],
      analytical: ['market analysis', 'financial analysis', 'process optimization', 'gap analysis', 'due diligence', 'benchmarking'],
      communication: ['presentation', 'workshop facilitation', 'proposal writing', 'executive communication', 'negotiation'],
      industry: ['management consulting', 'technology consulting', 'financial advisory', 'operations', 'strategy', 'digital transformation'],
      soft: ['problem-solving', 'adaptability', 'client focus', 'analytical thinking', 'persuasion'],
    },
  },
  'teacher': {
    keywords: ['teaching', 'education', 'curriculum', 'student', 'classroom', 'instruction', 'learning'],
    categories: {
      technical: ['lms', 'google classroom', 'canvas', 'blackboard', 'zoom', 'microsoft teams', 'smartboard', 'google workspace'],
      leadership: ['classroom management', 'department leadership', 'committee work', 'mentoring', 'coaching'],
      analytical: ['student assessment', 'data analysis', 'learning outcomes', 'performance tracking', 'differentiation'],
      communication: ['instruction', 'parent communication', 'student engagement', 'presentation', 'collaboration'],
      industry: ['k-12', 'higher education', 'corporate training', 'online education', 'special education', 'stem'],
      soft: ['patience', 'empathy', 'creativity', 'adaptability', 'organization'],
    },
  },
  'nurse': {
    keywords: ['nursing', 'patient', 'clinical', 'healthcare', 'medical', 'care', 'treatment'],
    categories: {
      technical: ['emr', 'epic', 'cerner', 'vital signs', 'iv therapy', 'medication administration', 'wound care', 'cpr', 'bcls', 'acls'],
      leadership: ['charge nurse', 'preceptor', 'unit leadership', 'committee participation', 'policy development'],
      analytical: ['patient assessment', 'clinical judgment', 'care planning', 'evidence-based practice', 'quality improvement'],
      communication: ['patient education', 'interdisciplinary communication', 'documentation', 'handoff', 'advocacy'],
      industry: ['hospital', 'clinic', 'long-term care', 'home health', 'ambulatory', 'emergency', 'pediatrics', 'icu'],
      soft: ['empathy', 'attention to detail', 'stress management', 'teamwork', 'compassion'],
    },
  },
  'accountant': {
    keywords: ['accounting', 'financial', 'audit', 'tax', 'ledger', 'reconciliation', 'compliance', 'gaap'],
    categories: {
      technical: ['quickbooks', 'sap', 'oracle', 'excel', 'sql', 'tableau', 'power bi', 'gaap', 'ifrs', 'tax software'],
      leadership: ['team management', 'process improvement', 'audit management', 'mentoring', 'department leadership'],
      analytical: ['financial analysis', 'audit procedures', 'variance analysis', 'risk assessment', 'compliance review', 'budgeting'],
      communication: ['financial reporting', 'presentation', 'client communication', 'regulatory filing', 'documentation'],
      industry: ['public accounting', 'corporate', 'government', 'nonprofit', 'healthcare', 'technology', 'manufacturing'],
      soft: ['attention to detail', 'integrity', 'time management', 'analytical thinking', 'organization'],
    },
  },
  'graphic-designer': {
    keywords: ['design', 'graphic', 'visual', 'creative', 'branding', 'layout', 'typography', 'illustration'],
    categories: {
      technical: ['photoshop', 'illustrator', 'indesign', 'figma', 'sketch', 'after effects', 'lightroom', 'premiere pro', 'blender', 'canva'],
      leadership: ['design direction', 'brand management', 'creative lead', 'freelance management', 'client relations'],
      analytical: ['design critique', 'user feedback', 'market research', 'trend analysis', 'brand analysis'],
      communication: ['visual storytelling', 'client presentation', 'concept presentation', 'collaboration', 'art direction'],
      industry: ['advertising', 'marketing', 'publishing', 'technology', 'entertainment', 'retail', 'agency'],
      soft: ['creativity', 'attention to detail', 'time management', 'adaptability', 'visual thinking'],
    },
  },
  'cybersecurity-analyst': {
    keywords: ['cybersecurity', 'security', 'infosec', 'threat', 'vulnerability', 'incident', 'compliance', 'penetration'],
    categories: {
      technical: ['siem', 'splunk', 'nessus', 'metasploit', 'wireshark', 'burp suite', 'firewall', 'ids/ips', 'python', 'linux', 'active directory'],
      leadership: ['incident response lead', 'security awareness training', 'team coordination', 'policy development'],
      analytical: ['threat analysis', 'vulnerability assessment', 'risk assessment', 'forensic analysis', 'log analysis', 'penetration testing'],
      communication: ['security reporting', 'incident communication', 'policy documentation', 'awareness training', 'executive briefings'],
      industry: ['finance', 'healthcare', 'government', 'technology', 'defense', 'energy', 'retail'],
      soft: ['attention to detail', 'critical thinking', 'problem-solving', 'ethics', 'continuous learning'],
    },
  },
  'mechanical-engineer': {
    keywords: ['mechanical', 'engineering', 'design', 'manufacturing', 'cad', 'simulation', 'prototype', 'thermal'],
    categories: {
      technical: ['autocad', 'solidworks', 'catia', 'ansys', 'matlab', 'simulink', 'fea', 'cfd', '3d printing', 'gd&t'],
      leadership: ['project engineering', 'team lead', 'cross-functional coordination', 'vendor management', 'mentoring'],
      analytical: ['design analysis', 'stress analysis', 'thermal analysis', 'failure analysis', 'tolerance analysis', 'product testing'],
      communication: ['engineering documentation', 'technical drawing', 'presentation', 'specification writing', 'cross-team communication'],
      industry: ['automotive', 'aerospace', 'manufacturing', 'energy', 'consumer products', 'robotics', 'medical devices'],
      soft: ['problem-solving', 'attention to detail', 'creativity', 'time management', 'teamwork'],
    },
  },
  'data-analyst': {
    keywords: ['data', 'analysis', 'reporting', 'dashboard', 'analytics', 'insights', 'visualization', 'sql'],
    categories: {
      technical: ['sql', 'excel', 'python', 'r', 'tableau', 'power bi', 'google analytics', 'snowflake', 'bigquery', 'looker'],
      leadership: ['project coordination', 'cross-functional collaboration', 'mentoring', 'data governance'],
      analytical: ['data analysis', 'statistical analysis', 'trend analysis', 'reporting', 'dashboard creation', 'data validation', 'etl'],
      communication: ['data visualization', 'storytelling', 'presentation', 'report writing', 'stakeholder communication'],
      industry: ['technology', 'finance', 'healthcare', 'marketing', 'retail', 'consulting', 'media'],
      soft: ['analytical thinking', 'attention to detail', 'curiosity', 'problem-solving', 'time management'],
    },
  },
  'executive-assistant': {
    keywords: ['executive', 'administrative', 'calendar', 'travel', 'communication', 'office', 'management'],
    categories: {
      technical: ['microsoft office', 'google workspace', 'calendar management', 'travel booking', 'expense reporting', 'crm', 'slack', 'zoom'],
      leadership: ['office management', 'event coordination', 'vendor management', 'team coordination'],
      analytical: ['schedule optimization', 'expense tracking', 'document organization', 'priority management'],
      communication: ['correspondence', 'gatekeeping', 'meeting coordination', 'confidential communication', 'client relations'],
      industry: ['technology', 'finance', 'legal', 'healthcare', 'consulting', 'media', 'nonprofit'],
      soft: ['organization', 'discretion', 'proactive', 'time management', 'adaptability'],
    },
  },
  'supply-chain-analyst': {
    keywords: ['supply chain', 'logistics', 'procurement', 'inventory', 'vendor', 'distribution', 'forecasting'],
    categories: {
      technical: ['sap', 'oracle', 'excel', 'tableau', 'power bi', 'sql', 'edi', 'wms', 'tms', 'erp'],
      leadership: ['vendor management', 'team coordination', 'process improvement', 'cross-functional leadership'],
      analytical: ['demand planning', 'inventory optimization', 'cost analysis', 'supplier analysis', 'logistics optimization', 'forecasting'],
      communication: ['reporting', 'presentation', 'negotiation', 'vendor communication', 'process documentation'],
      industry: ['manufacturing', 'retail', 'ecommerce', 'healthcare', 'technology', 'automotive', 'food & beverage'],
      soft: ['problem-solving', 'analytical thinking', 'attention to detail', 'adaptability', 'negotiation'],
    },
  },
}

// ─── ATS Section Headers ──────────────────────────────────────────────────────

export const ATS_SECTION_HEADERS: ATSSectionHeaders = {
  required: [
    'Experience', 'Work Experience', 'Professional Experience', 'Employment',
    'Education', 'Skills', 'Technical Skills', 'Competencies',
  ],
  recommended: [
    'Summary', 'Professional Summary', 'Objective', 'Profile',
    'Certifications', 'Licenses', 'Projects', 'Portfolio',
    'Awards', 'Honors', 'Achievements',
  ],
  avoided: [
    'References Available Upon Request', 'References', 'Personal Information',
    'Hobbies', 'Interests', 'Photo', 'Picture', 'Salary Requirements',
    'Availability', 'Marital Status', 'Religion', 'Nationality',
  ],
  optional: [
    'Volunteer Work', 'Volunteer Experience', 'Languages', 'Publications',
    'Conferences', 'Speaking Engagements', 'Patents', 'Affiliations',
    'Professional Development', 'Training',
  ],
}

// ─── Internal Helpers ─────────────────────────────────────────────────────────

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractAllText(resume: Resume): string {
  const parts: string[] = [
    resume.summary || '',
    resume.personal_info.professional_title || '',
    ...resume.experience.map((e: Experience) => `${e.position} ${e.company} ${e.description} ${e.highlights.join(' ')}`),
    ...resume.education.map((e: Education) => `${e.degree} ${e.field_of_study} ${e.institution} ${e.highlights.join(' ')}`),
    ...resume.skills.map((s: Skill) => s.name),
    ...resume.projects.map((p: Project) => `${p.name} ${p.description} ${p.technologies.join(' ')} ${p.highlights.join(' ')}`),
    ...resume.certifications.map((c: Certification) => `${c.name} ${c.issuer}`),
  ]
  return normalizeText(parts.join(' '))
}

function extractJobText(jobDescription: string): string {
  return normalizeText(jobDescription)
}

function countMatches(text: string, terms: string[]): { found: number; total: number; matched: string[] } {
  const matched: string[] = []
  for (const term of terms) {
    const normalized = normalizeText(term)
    if (normalized && text.includes(normalized)) {
      matched.push(term)
    }
  }
  return { found: matched.length, total: terms.length, matched }
}

function extractKeywordsFromJob(jobText: string): string[] {
  const words = jobText.split(' ')
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'shall', 'can', 'this', 'that',
    'these', 'those', 'it', 'its', 'we', 'our', 'you', 'your', 'they',
    'their', 'he', 'she', 'his', 'her', 'not', 'no', 'nor', 'if', 'then',
    'than', 'too', 'very', 'just', 'about', 'above', 'after', 'again',
    'all', 'also', 'any', 'as', 'because', 'before', 'between', 'both',
    'each', 'few', 'more', 'most', 'other', 'over', 'own', 'same',
    'so', 'some', 'such', 'through', 'under', 'until', 'while',
  ])

  const wordFreq = new Map<string, number>()
  for (const word of words) {
    const clean = word.replace(/[^\w]/g, '').toLowerCase()
    if (clean.length > 2 && !stopWords.has(clean)) {
      wordFreq.set(clean, (wordFreq.get(clean) || 0) + 1)
    }
  }

  const bigramFreq = new Map<string, number>()
  for (let i = 0; i < words.length - 1; i++) {
    const w1 = words[i].replace(/[^\w]/g, '').toLowerCase()
    const w2 = words[i + 1].replace(/[^\w]/g, '').toLowerCase()
    if (w1.length > 2 && w2.length > 2 && !stopWords.has(w1) && !stopWords.has(w2)) {
      const bigram = `${w1} ${w2}`
      bigramFreq.set(bigram, (bigramFreq.get(bigram) || 0) + 1)
    }
  }

  const keywords: string[] = []
  for (const entry of Array.from(bigramFreq.entries())) {
    const [bigram, count] = entry
    if (count >= 2) {
      keywords.push(bigram)
    }
  }
  for (const entry of Array.from(wordFreq.entries())) {
    const [word, count] = entry
    if (count >= 2) {
      keywords.push(word)
    }
  }

  return Array.from(new Set(keywords))
}

function extractNumbers(text: string): string[] {
  const patterns = [
    /\b\d+%\b/g,
    /\b\$[\d,]+(?:\.\d{2})?(?:\s*(?:k|m|b|million|billion|thousand))?\b/gi,
    /\b\d+(?:,\d{3})*(?:\.\d+)?\s*(?:percent|percentage)\b/gi,
    /\b\d+\s*(?:years?|months?|days?|hours?|weeks?)\b/gi,
    /\b\d+(?:\.\d+)?\s*(?:x|times)\b/gi,
    /\b(?:increased|decreased|improved|reduced|grew|saved|generated|delivered)\s.*?\d+/gi,
    /\b\d+(?:,\d{3})*\+?\s*(?:users?|customers?|clients?|employees?|team members?|people)\b/gi,
    /\b(?:top|best|ranked|#)\s*\d+/gi,
    /\b\d+(?:\.\d+)?\s*(?:k|m|b|million|billion|thousand)\b/gi,
  ]

  const matches: string[] = []
  for (const pattern of patterns) {
    const found = text.match(pattern)
    if (found) {
      matches.push(...found)
    }
  }
  return Array.from(new Set(matches))
}

// ─── Scoring Functions ────────────────────────────────────────────────────────

function scoreKeywordMatch(resumeText: string, jobText: string | null): number {
  if (!jobText) {
    const commonKeywords = [
      'experience', 'skills', 'education', 'professional', 'management',
      'development', 'analysis', 'design', 'implementation', 'strategy',
      'project', 'team', 'performance', 'results', 'improvement',
    ]
    const matches = countMatches(resumeText, commonKeywords)
    return Math.min(100, (matches.found / matches.total) * 100)
  }

  const jobKeywords = extractKeywordsFromJob(jobText)
  if (jobKeywords.length === 0) return 50

  const matches = countMatches(resumeText, jobKeywords)
  const baseScore = (matches.found / matches.total) * 100

  const exactPhraseBonus = matches.found > 0 ? Math.min(15, matches.found * 2) : 0

  return Math.min(100, baseScore + exactPhraseBonus)
}

function scoreSkillsCoverage(resume: Resume, jobText: string | null): number {
  const resumeSkills = resume.skills.map((s: Skill) => normalizeText(s.name))
  if (resumeSkills.length === 0) return 0

  if (!jobText) {
    const categoryDiversity = new Set(resume.skills.map((s: Skill) => s.category)).size
    const proficiencyDistribution = {
      beginner: resume.skills.filter((s: Skill) => s.proficiency === 'beginner').length,
      intermediate: resume.skills.filter((s: Skill) => s.proficiency === 'intermediate').length,
      advanced: resume.skills.filter((s: Skill) => s.proficiency === 'advanced').length,
      expert: resume.skills.filter((s: Skill) => s.proficiency === 'expert').length,
    }
    const hasDepth = proficiencyDistribution.advanced + proficiencyDistribution.expert > 0 ? 20 : 0
    const diversityScore = Math.min(40, categoryDiversity * 8)
    const coverageScore = Math.min(40, resumeSkills.length * 2)
    return Math.min(100, diversityScore + coverageScore + hasDepth)
  }

  const jobSkills = extractKeywordsFromJob(jobText)
  const matchedSkills = resumeSkills.filter((s: string) =>
    jobSkills.some((jk: string) => s.includes(jk) || jk.includes(s))
  )

  const baseScore = (matchedSkills.length / Math.max(1, Math.min(resumeSkills.length, jobSkills.length))) * 100

  const projectSkills = resume.projects.flatMap((p: Project) => p.technologies.map(normalizeText))
  const allSkills = [...resumeSkills, ...projectSkills]
  const projectBonus = projectSkills.length > 0 ? 10 : 0

  return Math.min(100, baseScore + projectBonus)
}

function scoreJobTitleAlignment(resume: Resume, jobText: string | null): number {
  const resumeTitle = normalizeText(resume.personal_info.professional_title || '')
  const resumePositions = resume.experience.map((e: Experience) => normalizeText(e.position))

  if (!jobText) {
    if (resumeTitle) return 60
    if (resumePositions.length > 0) return 50
    return 20
  }

  const jobTitlePatterns = [
    /job title[:\s]+([^\n,]+)/i,
    /position[:\s]+([^\n,]+)/i,
    /role[:\s]+([^\n,]+)/i,
    /we are looking for (?:a |an )?([^\n,]+)/i,
    /seeking (?:a |an )?([^\n,]+)/i,
    /hiring (?:a |an )?([^\n,]+)/i,
  ]

  let jobTitle = ''
  for (const pattern of jobTitlePatterns) {
    const match = jobText.match(pattern)
    if (match) {
      jobTitle = match[1].trim()
      break
    }
  }

  if (!jobTitle) {
    const firstLine = jobText.split('\n')[0] || jobText.split('.')[0]
    jobTitle = firstLine.slice(0, 100)
  }

  const normalizedJobTitle = normalizeText(jobTitle)
  if (!normalizedJobTitle) return 30

  let bestScore = 0
  const allTitles = [resumeTitle, ...resumePositions].filter(Boolean)

  for (const title of allTitles) {
    if (!title) continue

    const titleWords = title.split(' ').filter((w: string) => w.length > 2)
    const jobWords = normalizedJobTitle.split(' ').filter((w: string) => w.length > 2)

    const commonWords = titleWords.filter((w: string) => jobWords.includes(w))
    const wordScore = jobWords.length > 0 ? (commonWords.length / jobWords.length) * 100 : 0

    if (title === normalizedJobTitle || normalizedJobTitle.includes(title) || title.includes(normalizedJobTitle)) {
      bestScore = Math.max(bestScore, 100)
    } else if (commonWords.length > 0) {
      bestScore = Math.max(bestScore, wordScore)
    }
  }

  if (bestScore === 0) {
    const roleKeywords = Object.values(ROLE_KEYWORDS)
    const resumeCombined = [resumeTitle, ...resumePositions].join(' ')
    for (const role of roleKeywords) {
      const roleMatches = countMatches(resumeCombined, role.keywords)
      if (roleMatches.found > 0) {
        bestScore = Math.max(bestScore, 30 + roleMatches.found * 5)
      }
    }
  }

  return Math.min(100, bestScore || 25)
}

function scoreExperienceDepth(resume: Resume): number {
  if (resume.experience.length === 0) return 0

  let score = 0

  const roleProgression = analyzeRoleProgression(resume.experience)
  score += roleProgression * 25

  const avgHighlights = resume.experience.reduce((sum: number, e: Experience) => sum + e.highlights.length, 0) / resume.experience.length
  const highlightScore = Math.min(25, avgHighlights * 5)
  score += highlightScore

  const dateScore = analyzeEmploymentContinuity(resume.experience)
  score += dateScore * 25

  const descriptionLength = resume.experience.reduce((sum: number, e: Experience) => sum + (e.description?.length || 0), 0) / resume.experience.length
  const detailScore = Math.min(25, descriptionLength / 20)
  score += detailScore

  return Math.min(100, score)
}

function analyzeRoleProgression(experience: Experience[]): number {
  if (experience.length <= 1) return 30

  const positions = experience.map((e: Experience) => e.position.toLowerCase())
  const leadershipKeywords = ['lead', 'senior', 'principal', 'director', 'manager', 'head', 'chief', 'vp', 'vice president']
  const progressionIndicators = positions.filter((p: string) =>
    leadershipKeywords.some((k: string) => p.includes(k))
  )

  if (progressionIndicators.length >= 2) return 100
  if (progressionIndicators.length === 1) return 70

  const uniqueCompanies = new Set(experience.map((e: Experience) => e.company)).size
  if (uniqueCompanies >= 3) return 60
  if (uniqueCompanies === 2) return 50

  return 30
}

function analyzeEmploymentContinuity(experience: Experience[]): number {
  if (experience.length === 0) return 0

  let hasCurrentRole = false
  let gaps = 0

  for (const exp of experience) {
    if (exp.is_current) hasCurrentRole = true
  }

  if (!hasCurrentRole && experience.length > 0) {
    gaps += 15
  }

  const sortedExp = [...experience].sort((a: Experience, b: Experience) => {
    const dateA = new Date(a.end_date || a.start_date)
    const dateB = new Date(b.end_date || b.start_date)
    return dateB.getTime() - dateA.getTime()
  })

  for (let i = 0; i < sortedExp.length - 1; i++) {
    const currentEnd = sortedExp[i].end_date ? new Date(sortedExp[i].end_date!) : new Date()
    const nextStart = new Date(sortedExp[i + 1].start_date)
    const diffMonths = (currentEnd.getTime() - nextStart.getTime()) / (1000 * 60 * 60 * 24 * 30)

    if (diffMonths > 6) {
      gaps += 10
    }
  }

  return Math.max(0, 100 - gaps)
}

function scoreQuantifiedImpact(resume: Resume): QuantifiedImpactResult {
  const allBullets = [
    ...resume.experience.flatMap((e: Experience) => e.highlights),
    ...resume.projects.flatMap((p: Project) => p.highlights),
  ]

  if (allBullets.length === 0) {
    return { score: 0, bulletsWithMetrics: 0, totalBullets: 0, suggestions: ['Add quantified achievements to your experience and projects'] }
  }

  let bulletsWithMetrics = 0
  const suggestions: string[] = []

  for (const bullet of allBullets) {
    const numbers = extractNumbers(bullet)
    if (numbers.length > 0) {
      bulletsWithMetrics++
    }
  }

  const ratio = bulletsWithMetrics / allBullets.length
  const baseScore = ratio * 100

  const metricTypes = new Set<string>()
  for (const bullet of allBullets) {
    if (/\d+%/.test(bullet)) metricTypes.add('percentage')
    if (/\$/.test(bullet)) metricTypes.add('monetary')
    if (/\d+\s*(years?|months?)/.test(bullet)) metricTypes.add('timeframe')
    if (/\d+x|\d+\s*times/.test(bullet)) metricTypes.add('multiplier')
    if (/\d+(?:,\d{3})*\+?\s*(users?|customers?|clients?|employees?)/.test(bullet)) metricTypes.add('scale')
  }

  const diversityBonus = metricTypes.size * 5

  if (ratio < 0.3) {
    suggestions.push('Only ' + Math.round(ratio * 100) + '% of bullets contain quantified metrics. Aim for 60%+')
  }
  if (!metricTypes.has('percentage')) {
    suggestions.push('Add percentage-based metrics to show impact (e.g., "increased by 25%")')
  }
  if (!metricTypes.has('monetary')) {
    suggestions.push('Consider adding monetary values to demonstrate financial impact')
  }
  if (!metricTypes.has('scale')) {
    suggestions.push('Include team size or user/customer counts to show scope')
  }

  return {
    score: Math.min(100, baseScore + diversityBonus),
    bulletsWithMetrics,
    totalBullets: allBullets.length,
    suggestions,
  }
}

function scoreFormatting(resume: Resume): FormattingCheck {
  const issues: ATSIssue[] = []
  const warnings: string[] = []
  let score = 100

  if (!resume.personal_info.email || !resume.personal_info.email.includes('@')) {
    issues.push({ severity: 'critical', category: 'Contact', message: 'Valid email address is required' })
    score -= 20
  }

  if (!resume.personal_info.phone) {
    issues.push({ severity: 'warning', category: 'Contact', message: 'Phone number is recommended' })
    score -= 5
  }

  if (!resume.personal_info.location) {
    warnings.push('Location information helps ATS systems')
    score -= 3
  }

  if (resume.experience.length > 0) {
    const hasDescriptions = resume.experience.every((e: Experience) => e.description && e.description.length > 0)
    if (!hasDescriptions) {
      issues.push({ severity: 'critical', category: 'Content', message: 'All experience entries must have descriptions' })
      score -= 15
    }

    const hasHighlights = resume.experience.some((e: Experience) => e.highlights.length > 0)
    if (!hasHighlights) {
      warnings.push('Bullet points in experience improve ATS readability')
      score -= 5
    }
  }

  if (resume.education.length > 0) {
    const hasDegree = resume.education.every((e: Education) => e.degree && e.field_of_study)
    if (!hasDegree) {
      warnings.push('Complete degree information for all education entries')
      score -= 3
    }
  }

  if (resume.summary && resume.summary.length < 50) {
    warnings.push('Professional summary should be at least 50 characters')
    score -= 3
  }

  if (resume.summary && resume.summary.length > 500) {
    warnings.push('Professional summary should be under 500 characters')
    score -= 3
  }

  const totalLength = JSON.stringify(resume).length
  if (totalLength > 50000) {
    warnings.push('Resume may be too long for optimal ATS processing')
    score -= 5
  }

  return {
    score: Math.max(0, score),
    issues,
    warnings,
  }
}

function scoreSectionStructure(resume: Resume): number {
  let score = 0

  const requiredHeaders = ATS_SECTION_HEADERS.required.map(normalizeText)
  const resumeText = normalizeText(JSON.stringify(resume))

  for (const header of requiredHeaders) {
    const headerWords = header.split(' ')
    const hasAll = headerWords.every((w: string) => resumeText.includes(w))
    if (hasAll) {
      score += 10
    }
  }

  if (resume.experience.length > 0) score += 10
  if (resume.education.length > 0) score += 10
  if (resume.skills.length > 0) score += 10

  const recommendedHeaders = ATS_SECTION_HEADERS.recommended.map(normalizeText)
  for (const header of recommendedHeaders) {
    const headerWords = header.split(' ')
    const hasAll = headerWords.every((w: string) => resumeText.includes(w))
    if (hasAll) {
      score += 5
    }
  }

  const avoidedHeaders = ATS_SECTION_HEADERS.avoided.map(normalizeText)
  for (const header of avoidedHeaders) {
    const headerWords = header.split(' ')
    const hasAll = headerWords.every((w: string) => resumeText.includes(w))
    if (hasAll) {
      score -= 10
    }
  }

  return Math.min(100, Math.max(0, score))
}

function scoreEducation(resume: Resume): number {
  if (resume.education.length === 0) return 0

  let score = 0

  const hasRelevantDegree = resume.education.some((e: Education) => {
    const field = normalizeText(e.field_of_study)
    const degree = normalizeText(e.degree)
    return field.length > 0 && degree.length > 0
  })
  if (hasRelevantDegree) score += 40

  const hasGPA = resume.education.some((e: Education) => e.gpa && parseFloat(e.gpa) >= 3.0)
  if (hasGPA) score += 15

  const hasHighlights = resume.education.some((e: Education) => e.highlights.length > 0)
  if (hasHighlights) score += 15

  const hasDates = resume.education.every((e: Education) => e.start_date)
  if (hasDates) score += 15

  const hasMultiple = resume.education.length >= 2
  if (hasMultiple) score += 15

  return Math.min(100, score)
}

// ─── Main Export: analyzeATS ──────────────────────────────────────────────────

export function analyzeATS(resume: Resume, jobDescription?: string): ATSScore {
  const resumeText = extractAllText(resume)
  const jobText = jobDescription ? extractJobText(jobDescription) : null

  const keywordMatch = scoreKeywordMatch(resumeText, jobText)
  const skillsCoverage = scoreSkillsCoverage(resume, jobText)
  const jobTitleAlignment = scoreJobTitleAlignment(resume, jobText)
  const experienceDepth = scoreExperienceDepth(resume)
  const quantifiedImpact = scoreQuantifiedImpact(resume)
  const formatting = scoreFormatting(resume)
  const sectionStructure = scoreSectionStructure(resume)
  const education = scoreEducation(resume)

  const overall = Math.round(
    keywordMatch * WEIGHTS.keywordMatch +
    skillsCoverage * WEIGHTS.skillsCoverage +
    jobTitleAlignment * WEIGHTS.jobTitleAlignment +
    experienceDepth * WEIGHTS.experienceDepth +
    quantifiedImpact.score * WEIGHTS.quantifiedImpact +
    formatting.score * WEIGHTS.formatting +
    sectionStructure * WEIGHTS.sectionStructure +
    education * WEIGHTS.education
  )

  const issues: ATSIssue[] = [...formatting.issues]
  const suggestions: ATSSuggestion[] = []

  if (keywordMatch < 50) {
    suggestions.push({
      category: 'Keywords',
      title: 'Improve keyword matching',
      description: jobDescription
        ? 'Your resume is missing key terms from the job description. Add relevant keywords naturally throughout your content.'
        : 'Consider adding industry-standard keywords to improve ATS visibility.',
      impact: 'high',
    })
  }

  if (skillsCoverage < 60) {
    suggestions.push({
      category: 'Skills',
      title: 'Expand skills section',
      description: 'Add more relevant technical and soft skills. Include both broad categories and specific tools.',
      impact: 'high',
    })
  }

  if (jobTitleAlignment < 50) {
    suggestions.push({
      category: 'Title',
      title: 'Better align job title',
      description: 'Your current title or past positions may not match what ATS systems are looking for. Consider using standard industry titles.',
      impact: 'medium',
    })
  }

  if (experienceDepth < 50) {
    suggestions.push({
      category: 'Experience',
      title: 'Strengthen experience section',
      description: 'Add more detailed descriptions and bullet points to your work experience. Show progression and impact.',
      impact: 'high',
    })
  }

  for (const suggestion of quantifiedImpact.suggestions) {
    suggestions.push({
      category: 'Impact',
      title: 'Add quantified metrics',
      description: suggestion,
      impact: 'high',
    })
  }

  if (sectionStructure < 70) {
    suggestions.push({
      category: 'Structure',
      title: 'Improve section organization',
      description: 'Ensure all standard sections are present and properly labeled for ATS parsing.',
      impact: 'medium',
    })
  }

  if (education < 50) {
    suggestions.push({
      category: 'Education',
      title: 'Enhance education details',
      description: 'Add relevant coursework, GPA (if strong), honors, and activities to strengthen your education section.',
      impact: 'medium',
    })
  }

  return {
    overall,
    breakdown: {
      keywordMatch,
      skillsCoverage,
      jobTitleAlignment,
      experienceDepth,
      quantifiedImpact: quantifiedImpact.score,
      formatting: formatting.score,
      sectionStructure,
      education,
    },
    issues,
    suggestions,
  }
}

// ─── Export: checkFormatting ──────────────────────────────────────────────────

export function checkFormatting(resume: Resume): FormattingCheck {
  return scoreFormatting(resume)
}

// ─── Export: checkQuantifiedImpact ────────────────────────────────────────────

export function checkQuantifiedImpact(bullets: string[]): QuantifiedImpactResult {
  if (bullets.length === 0) {
    return { score: 0, bulletsWithMetrics: 0, totalBullets: 0, suggestions: ['Add bullet points to showcase your achievements'] }
  }

  let bulletsWithMetrics = 0
  const suggestions: string[] = []

  for (const bullet of bullets) {
    const numbers = extractNumbers(bullet)
    if (numbers.length > 0) {
      bulletsWithMetrics++
    }
  }

  const ratio = bulletsWithMetrics / bullets.length
  const baseScore = ratio * 100

  const metricTypes = new Set<string>()
  for (const bullet of bullets) {
    if (/\d+%/.test(bullet)) metricTypes.add('percentage')
    if (/\$/.test(bullet)) metricTypes.add('monetary')
    if (/\d+\s*(years?|months?)/.test(bullet)) metricTypes.add('timeframe')
    if (/\d+x|\d+\s*times/.test(bullet)) metricTypes.add('multiplier')
    if (/\d+(?:,\d{3})*\+?\s*(users?|customers?|clients?|employees?)/.test(bullet)) metricTypes.add('scale')
  }

  const diversityBonus = metricTypes.size * 5

  if (ratio < 0.3) {
    suggestions.push(`Only ${Math.round(ratio * 100)}% of bullets contain metrics. Aim for at least 60%.`)
  }
  if (!metricTypes.has('percentage')) {
    suggestions.push('Add percentage-based metrics to demonstrate impact (e.g., "increased efficiency by 35%")')
  }
  if (!metricTypes.has('monetary')) {
    suggestions.push('Include dollar amounts to show financial impact (e.g., "saved $50K annually")')
  }
  if (!metricTypes.has('scale')) {
    suggestions.push('Mention team sizes, user counts, or customer numbers to show scope')
  }
  if (ratio >= 0.6) {
    suggestions.push('Good use of metrics! Consider diversifying metric types for even stronger impact.')
  }

  return {
    score: Math.min(100, baseScore + diversityBonus),
    bulletsWithMetrics,
    totalBullets: bullets.length,
    suggestions,
  }
}

// ─── Export: improveBullet ────────────────────────────────────────────────────

export function improveBullet(bullet: string, role: string): BulletImprovement {
  const roleData = ROLE_KEYWORDS[role]
  const verbs = roleData
    ? [...ACTION_VERBS.technical, ...ACTION_VERBS.leadership, ...ACTION_VERBS.achievement]
    : [...ACTION_VERBS.technical, ...ACTION_VERBS.achievement]

  const hasNumbers = /\d+/.test(bullet)
  const hasActionVerb = Object.values(ACTION_VERBS).flat().some((v: string) =>
    bullet.toLowerCase().startsWith(v.toLowerCase())
  )
  const hasImpact = /(?:increased|decreased|improved|reduced|saved|generated|delivered|achieved|exceeded|led|managed|developed|implemented|designed|created)/i.test(bullet)

  let weak = bullet
  if (!hasActionVerb) {
    const randomVerb = verbs[Math.floor(Math.random() * verbs.length)]
    weak = `${randomVerb} ${bullet.charAt(0).toLowerCase()}${bullet.slice(1)}`
  }

  let better = weak
  if (!hasNumbers) {
    const metrics = ['by 25%', 'for 10+ team members', 'resulting in $50K savings', 'across 3 departments', 'within 6-month timeline']
    const randomMetric = metrics[Math.floor(Math.random() * metrics.length)]
    better = `${weak.replace(/\.$/, '')} ${randomMetric}.`
  }

  const keywords = roleData?.categories.technical.slice(0, 3).join(', ') || 'modern technologies, best practices, industry standards'
  let best = better
  if (!hasImpact) {
    best = better.replace(
      /^(.*?)(\s+|$)/,
      () => {
        const impactVerbs = ['Spearheaded', 'Orchestrated', 'Pioneered', 'Transformed', 'Revolutionized']
        return impactVerbs[Math.floor(Math.random() * impactVerbs.length)] + ' '
      }
    )
    if (!best.includes(keywords.split(',')[0].trim())) {
      best = best.replace(/\.$/, ` using ${keywords}.`)
    }
  }

  return {
    original: bullet,
    weak,
    better,
    best,
  }
}
