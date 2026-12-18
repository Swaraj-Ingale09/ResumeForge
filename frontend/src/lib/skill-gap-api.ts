import { api } from '@/lib/api'

export interface ExtractedSkill {
  name: string
  category: string
  subcategory: string
  proficiency: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  importance: 'critical' | 'important' | 'nice_to_have'
  confidence: number
  context: string
  years_experience: number | null
  aliases: string[]
}

export interface SkillCluster {
  domain: string
  skills: string[]
  coherence_score: number
  description: string
}

export interface ExtractSkillsResponse {
  skills: ExtractedSkill[]
  skill_clusters: SkillCluster[]
  inferred_capabilities: string[]
  total_skills_found: number
  processing_time_ms: number
}

export interface ParsedJDSkill {
  name: string
  canonical_name: string
  category: string
  importance: string
  context: string
  confidence: number
}

export interface ParsedJDExperience {
  min_years: number | null
  max_years: number | null
  seniority_level: string
  raw_text: string
}

export interface ParsedJobDescription {
  role_title: string
  experience_level: ParsedJDExperience
  required_skills: ParsedJDSkill[]
  preferred_skills: ParsedJDSkill[]
  responsibilities: string[]
  qualifications: string[]
  overall_confidence: number
}

export interface SkillGapAnalysisResponse {
  id: string
  target_role: string
  job_description: string
  resume_snapshot: Record<string, unknown>
  current_skills: Array<Record<string, unknown>>
  required_skills: RequiredSkill[]
  matched_skills: MatchedSkill[]
  missing_skills: MissingSkill[]
  nice_to_have_skills: NiceToHaveSkill[]
  radar_scores: RadarScores
  priority_matrix: PriorityMatrix
  career_trajectory: CareerTrajectory
  market_intelligence: MarketIntelligence
  executive_summary: string
  overall_match: number
  ai_raw_response: Record<string, unknown>
  processing_time_ms: number
  created_at: string
  parsed_jd: ParsedJobDescription | null
  confidence_score: number
}

export interface RequiredSkill {
  name: string
  category: string
  importance: 'critical' | 'important' | 'nice_to_have'
  required_level: string
  description: string
}

export interface MatchedSkill {
  name: string
  category: string
  user_level: string
  required_level: string
  gap_assessment: 'exceeds' | 'meets' | 'approaching' | 'needs_work'
  notes: string
}

export interface MissingSkill {
  name: string
  category: string
  importance: 'critical' | 'important' | 'nice_to_have'
  required_level: string
  current_level: string
  gap_severity: 'critical_gap' | 'significant_gap' | 'minor_gap'
  priority_score: number
  estimated_learning_time: string
  difficulty: 'easy' | 'moderate' | 'hard'
  prerequisites: string[]
  career_impact: string
}

export interface NiceToHaveSkill {
  name: string
  category: string
  reason: string
  priority_score: number
  estimated_learning_time: string
}

export interface RadarScores {
  technical_depth: number
  technical_breadth: number
  domain_knowledge: number
  tooling_proficiency: number
  soft_skills: number
  leadership: number
}

export interface PriorityMatrix {
  high_impact_low_effort: string[]
  high_impact_high_effort: string[]
  low_impact_low_effort: string[]
  low_impact_high_effort: string[]
}

export interface CareerTrajectory {
  current_level_assessment: string
  target_level_assessment: string
  readiness_score: number
  intermediate_roles: IntermediateRole[]
  estimated_full_readiness: string
  acceleration_opportunities: string[]
}

export interface IntermediateRole {
  role: string
  skills_to_gain: string[]
  estimated_timeframe: string
  why: string
}

export interface MarketIntelligence {
  demand_score: number
  salary_range: string
  salary_premium_for_missing_skills: string
  trending_skills: string[]
  declining_skills: string[]
  competition_level: string
  hot_skill_combinations: string[]
}

export interface LearningPlan {
  total_estimated_time: string
  weekly_commitment_hours: number
  phases: LearningPhase[]
}

export interface LearningPhase {
  phase: number
  name: string
  duration: string
  skills: string[]
  goal: string
}

export interface SkillProgress {
  id: string
  analysis: string | null
  skill_name: string
  category: string
  status: 'not_started' | 'in_progress' | 'completed' | 'verified'
  current_level: string
  target_level: string
  hours_invested: number
  notes: string
  completed_at: string | null
  created_at: string
  updated_at: string
}

export const skillGapApi = {
  extractSkills: (data: { source_type: 'resume' | 'job_description'; content: string; target_role?: string }) =>
    api.postWithRetry<ExtractSkillsResponse>('/skill-gap/extract-skills/', data),

  analyzeGap: (data: {
    target_role: string
    job_description?: string
    current_skills?: Array<Record<string, unknown>>
    resume_data?: Record<string, unknown>
  }) => api.postWithRetry<SkillGapAnalysisResponse>('/skill-gap/analyze/', data),

  parseJD: (job_description: string) =>
    api.post<ParsedJobDescription>('/skill-gap/parse-jd/', { job_description }),

  getHistory: () => api.get<Array<{ id: string; target_role: string; overall_match: number; created_at: string }>>('/skill-gap/history/'),

  getAnalysis: (id: string) => api.get<SkillGapAnalysisResponse>(`/skill-gap/analysis/${id}/`),

  getProgress: (params?: { skill?: string; status?: string }) => {
    const query = new URLSearchParams()
    if (params?.skill) query.set('skill', params.skill)
    if (params?.status) query.set('status', params.status)
    const qs = query.toString()
    return api.get<SkillProgress[]>(`/skill-gap/progress/${qs ? `?${qs}` : ''}`)
  },

  createProgress: (data: {
    analysis?: string
    skill_name: string
    category?: string
    status?: string
    current_level?: string
    target_level?: string
    notes?: string
  }) => api.post<SkillProgress>('/skill-gap/progress/', data),

  updateProgress: (id: string, data: Partial<SkillProgress>) =>
    api.patch<SkillProgress>(`/skill-gap/progress/${id}/`, data),

  getMarketData: (skills: string[]) =>
    api.get<Record<string, { market_demand: number; salary_impact: string; trending: boolean; category: string }>>(
      `/skill-gap/market-data/?skills=${skills.join(',')}`
    ),

  searchSkills: (q: string) =>
    api.get<Array<{ name: string; category: string; aliases: string[] }>>(`/skill-gap/suggestions/?q=${encodeURIComponent(q)}`),
}
