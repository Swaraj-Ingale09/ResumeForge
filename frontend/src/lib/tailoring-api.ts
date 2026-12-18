import { api } from '@/lib/api'
import type { Resume } from '@/types'

// ─── Types ─────────────────────────────────────────────────────────────────

export interface TailoringRequest {
  resume_data: Resume
  job_description: string
  target_role: string
  target_company: string
}

export interface Transformation {
  section: string
  field: string
  original: string
  optimized: string
  transformation_type:
    | 'star_rewrite'
    | 'keyword_addition'
    | 'metric_enhancement'
    | 'verb_upgrade'
    | 'summary_tailor'
    | 'skills_reorder'
    | 'general'
  reason: string
  keywords_added: string[]
  confidence: number
  factual_accuracy: 'verified' | 'preserved' | 'enhanced'
}

export interface KeywordAnalysis {
  total_jd_keywords: number
  matched_before: number
  matched_after: number
  critical_missing: string[]
  strategic_additions: string[]
  unsupported_skipped: string[]
}

export interface TailoringResult {
  optimized_resume: Resume
  keyword_coverage_before: number
  keyword_coverage_after: number
  transformations: Transformation[]
  keyword_analysis: KeywordAnalysis
  confidence_score: number
  validation_status: 'passed' | 'passed_with_warnings' | 'failed' | 'partial'
  validation_notes: string
  ats_score_before: number
  ats_score_after: number
  processing_time_ms: number
}

// ─── API Client ────────────────────────────────────────────────────────────

export const tailoringApi = {
  /**
   * Tailor a resume for a specific job posting.
   *
   * @param request - Resume data, JD, target role/company
   * @returns Structured tailoring result with optimized resume, transformations, scores
   */
  tailorResume: (request: TailoringRequest) =>
    api.post<TailoringResult>('/ai/tailor-resume/', request),

  /**
   * Rewrite a single bullet point using STAR methodology.
   */
  rewriteBullet: (data: {
    original_bullet: string
    target_role: string
    jd_keywords: string[]
  }) =>
    api.post<{
      rewritten: string
      action_verb: string
      keywords_incorporated: string[]
      metrics_added: boolean
      confidence: number
      changes_made: string
    }>('/ai/rewrite-bullet/', data),

  /**
   * Extract keywords from a job description.
   */
  extractKeywords: (data: { job_description: string; target_role: string }) =>
    api.post<{
      hard_skills: Array<{ keyword: string; importance: string; category: string }>
      soft_skills: Array<{ keyword: string; importance: string }>
      domain_terms: string[]
      action_verbs: string[]
      qualifications: string[]
      total_keywords: number
    }>('/ai/extract-keywords/', data),
}
