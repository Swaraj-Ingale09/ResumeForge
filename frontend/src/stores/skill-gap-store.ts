import { create } from 'zustand'
import { skillGapApi } from '@/lib/skill-gap-api'
import type {
  ExtractedSkill,
  SkillGapAnalysisResponse,
  SkillProgress,
  RadarScores,
  PriorityMatrix,
  CareerTrajectory,
  MarketIntelligence,
  ParsedJobDescription,
} from '@/lib/skill-gap-api'

interface SkillGapState {
  extractedSkills: ExtractedSkill[]
  currentSkills: Array<{ name: string; category: string; proficiency: string; source: string }>
  targetRole: string
  jobDescription: string
  parsedJD: ParsedJobDescription | null
  analysis: SkillGapAnalysisResponse | null
  analyses: Array<{ id: string; target_role: string; overall_match: number; created_at: string }>
  progress: SkillProgress[]
  radarScores: RadarScores | null
  priorityMatrix: PriorityMatrix | null
  careerTrajectory: CareerTrajectory | null
  marketIntelligence: MarketIntelligence | null

  isExtracting: boolean
  isAnalyzing: boolean
  isParsingJD: boolean
  isLoadingHistory: boolean
  isLoadingProgress: boolean
  error: string | null

  setTargetRole: (role: string) => void
  setJobDescription: (jd: string) => void
  addCurrentSkill: (skill: { name: string; category: string; proficiency: string; source: string }) => void
  removeCurrentSkill: (name: string) => void
  setCurrentSkills: (skills: Array<{ name: string; category: string; proficiency: string; source: string }>) => void

  parseJD: (jdText: string) => Promise<ParsedJobDescription | null>
  extractFromResume: (resumeText: string) => Promise<ExtractedSkill[]>
  extractFromJD: (jdText: string) => Promise<ExtractedSkill[]>
  analyzeGap: () => Promise<SkillGapAnalysisResponse | null>
  loadHistory: () => Promise<void>
  loadAnalysis: (id: string) => Promise<void>
  loadProgress: () => Promise<void>
  updateProgress: (id: string, data: Partial<SkillProgress>) => Promise<void>
  createProgress: (data: { skill_name: string; category?: string; target_level?: string; analysis?: string }) => Promise<void>
  clearAnalysis: () => void
  clearError: () => void
}

export const useSkillGapStore = create<SkillGapState>((set, get) => ({
  extractedSkills: [],
  currentSkills: [],
  targetRole: '',
  jobDescription: '',
  parsedJD: null,
  analysis: null,
  analyses: [],
  progress: [],
  radarScores: null,
  priorityMatrix: null,
  careerTrajectory: null,
  marketIntelligence: null,

  isExtracting: false,
  isAnalyzing: false,
  isParsingJD: false,
  isLoadingHistory: false,
  isLoadingProgress: false,
  error: null,

  setTargetRole: (role) => set({ targetRole: role }),
  setJobDescription: (jd) => set({ jobDescription: jd, parsedJD: null }),

  addCurrentSkill: (skill) =>
    set((state) => {
      if (state.currentSkills.some((s) => s.name.toLowerCase() === skill.name.toLowerCase())) return state
      return { currentSkills: [...state.currentSkills, skill] }
    }),

  removeCurrentSkill: (name) =>
    set((state) => ({
      currentSkills: state.currentSkills.filter((s) => s.name !== name),
    })),

  setCurrentSkills: (skills) => set({ currentSkills: skills }),

  parseJD: async (jdText) => {
    if (!jdText.trim()) {
      set({ parsedJD: null })
      return null
    }
    set({ isParsingJD: true, error: null })
    try {
      const result = await skillGapApi.parseJD(jdText)
      set({ parsedJD: result, isParsingJD: false })
      return result
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'JD parsing failed'
      set({ error: msg, isParsingJD: false })
      return null
    }
  },

  extractFromResume: async (resumeText) => {
    set({ isExtracting: true, error: null })
    try {
      const result = await skillGapApi.extractSkills({
        source_type: 'resume',
        content: resumeText,
        target_role: get().targetRole,
      })
      const skills = result.skills.map((s) => ({
        name: s.name,
        category: s.category,
        proficiency: s.proficiency,
        source: 'resume',
      }))
      set({ extractedSkills: result.skills, isExtracting: false })
      return result.skills
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Skill extraction failed'
      set({ error: msg, isExtracting: false })
      return []
    }
  },

  extractFromJD: async (jdText) => {
    set({ isExtracting: true, error: null })
    try {
      const result = await skillGapApi.extractSkills({
        source_type: 'job_description',
        content: jdText,
        target_role: get().targetRole,
      })
      set({ extractedSkills: result.skills, isExtracting: false })
      return result.skills
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Skill extraction failed'
      set({ error: msg, isExtracting: false })
      return []
    }
  },

  analyzeGap: async () => {
    const { targetRole, jobDescription, currentSkills } = get()
    const hasInput = targetRole || jobDescription || currentSkills.length > 0
    if (!hasInput) {
      set({ error: 'Please provide a target role, job description, or current skills' })
      return null
    }

    set({ isAnalyzing: true, error: null })
    try {
      const result = await skillGapApi.analyzeGap({
        target_role: targetRole,
        job_description: jobDescription,
        current_skills: currentSkills.map((s) => ({
          name: s.name,
          category: s.category,
          proficiency: s.proficiency,
          source: s.source,
        })),
      })

      set({
        analysis: result,
        radarScores: result.radar_scores,
        priorityMatrix: result.priority_matrix,
        careerTrajectory: result.career_trajectory,
        marketIntelligence: result.market_intelligence,
        isAnalyzing: false,
      })
      return result
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Analysis failed'
      set({ error: msg, isAnalyzing: false })
      return null
    }
  },

  loadHistory: async () => {
    set({ isLoadingHistory: true })
    try {
      const data = await skillGapApi.getHistory()
      set({ analyses: data, isLoadingHistory: false })
    } catch {
      set({ isLoadingHistory: false })
    }
  },

  loadAnalysis: async (id) => {
    set({ isAnalyzing: true, error: null })
    try {
      const result = await skillGapApi.getAnalysis(id)
      set({
        analysis: result,
        radarScores: result.radar_scores,
        priorityMatrix: result.priority_matrix,
        careerTrajectory: result.career_trajectory,
        marketIntelligence: result.market_intelligence,
        targetRole: result.target_role,
        jobDescription: result.job_description,
        isAnalyzing: false,
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load analysis'
      set({ error: msg, isAnalyzing: false })
    }
  },

  loadProgress: async () => {
    set({ isLoadingProgress: true })
    try {
      const data = await skillGapApi.getProgress()
      set({ progress: data, isLoadingProgress: false })
    } catch {
      set({ isLoadingProgress: false })
    }
  },

  updateProgress: async (id, data) => {
    try {
      const updated = await skillGapApi.updateProgress(id, data)
      set((state) => ({
        progress: state.progress.map((p) => (p.id === id ? updated : p)),
      }))
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update progress'
      set({ error: msg })
    }
  },

  createProgress: async (data) => {
    try {
      const created = await skillGapApi.createProgress(data)
      set((state) => ({
        progress: [created, ...state.progress],
      }))
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create progress'
      set({ error: msg })
    }
  },

  clearAnalysis: () =>
    set({
      analysis: null,
      radarScores: null,
      priorityMatrix: null,
      careerTrajectory: null,
      marketIntelligence: null,
    }),

  clearError: () => set({ error: null }),
}))
