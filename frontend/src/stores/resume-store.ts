import { create } from 'zustand'
import { api } from '@/lib/api'
import type { Resume, PersonalInfo, Experience, Education, Skill, Project, Certification, ResumeTheme } from '@/types'
import { DEFAULT_THEME } from '@/types'
import { generateId } from '@/lib/utils'

interface ResumeState {
  currentResume: Resume | null
  resumes: Resume[]
  isEditing: boolean
  activeSection: string
  theme: ResumeTheme
  isSaving: boolean
  lastSavedAt: string | null
  autoSaveEnabled: boolean
  isLoading: boolean

  history: Resume[]
  historyIndex: number
  canUndo: boolean
  canRedo: boolean

  sectionCompletion: Record<string, number>

  loadResumes: () => Promise<void>
  loadResume: (id: string) => Promise<void>
  createResume: (title: string, template?: string) => Promise<Resume>
  deleteResume: (id: string) => Promise<void>
  setCurrentResume: (resume: Resume | null) => void
  setResumes: (resumes: Resume[]) => void
  setIsEditing: (editing: boolean) => void
  setActiveSection: (section: string) => void
  setTheme: (theme: Partial<ResumeTheme>) => void
  setIsSaving: (saving: boolean) => void
  setLastSavedAt: (at: string) => void
  setAutoSaveEnabled: (enabled: boolean) => void
  updateResume: (updates: Partial<Resume>) => void
  updatePersonalInfo: (info: Partial<PersonalInfo>) => void
  updateSummary: (summary: string) => void
  addExperience: (exp: Omit<Experience, 'id'>) => void
  updateExperience: (id: string, exp: Partial<Experience>) => void
  removeExperience: (id: string) => void
  addEducation: (edu: Omit<Education, 'id'>) => void
  updateEducation: (id: string, edu: Partial<Education>) => void
  removeEducation: (id: string) => void
  addSkill: (skill: Omit<Skill, 'id'>) => void
  updateSkill: (id: string, skill: Partial<Skill>) => void
  removeSkill: (id: string) => void
  addProject: (project: Omit<Project, 'id'>) => void
  updateProject: (id: string, project: Partial<Project>) => void
  removeProject: (id: string) => void
  addCertification: (cert: Omit<Certification, 'id'>) => void
  updateCertification: (id: string, cert: Partial<Certification>) => void
  removeCertification: (id: string) => void
  undo: () => void
  redo: () => void
  resetResume: () => void
  calculateSectionCompletion: () => void
  exportResume: () => void
  importResume: (file: File) => Promise<void>
}

function resumeToApiData(resume: Resume) {
  return {
    title: resume.title,
    template_id: resume.template,
    parsed_data: {
      personal_info: resume.personal_info,
      summary: resume.summary,
      experience: resume.experience,
      education: resume.education,
      skills: resume.skills,
      projects: resume.projects,
      certifications: resume.certifications,
    },
  }
}

function apiDataToResume(data: Record<string, unknown>): Resume {
  const parsed = (data.parsed_data as Record<string, unknown>) || {}
  return {
    id: data.id as string,
    user_id: 'api',
    title: (data.title as string) || 'Untitled Resume',
    template: (data.template_id as string) || 'modern',
    personal_info: (parsed.personal_info as PersonalInfo) || {
      first_name: '', last_name: '', email: '', phone: '', location: '',
    },
    summary: (parsed.summary as string) || '',
    experience: (parsed.experience as Experience[]) || [],
    education: (parsed.education as Education[]) || [],
    skills: (parsed.skills as Skill[]) || [],
    projects: (parsed.projects as Project[]) || [],
    certifications: (parsed.certifications as Certification[]) || [],
    created_at: (data.created_at as string) || new Date().toISOString(),
    updated_at: (data.updated_at as string) || new Date().toISOString(),
  }
}

const calculateCompletion = (resume: Resume): Record<string, number> => {
  const personalFields = [
    resume.personal_info.first_name,
    resume.personal_info.last_name,
    resume.personal_info.email,
    resume.personal_info.phone,
    resume.personal_info.location,
  ]
  const personalComplete = personalFields.filter(Boolean).length / personalFields.length

  const summaryComplete = resume.summary.length > 0 ? 1 : 0

  const experienceComplete = resume.experience.length > 0
    ? resume.experience.reduce((acc, exp) => {
        const fields = [exp.position, exp.company, exp.description]
        const filled = fields.filter(Boolean).length / fields.length
        const hasBullets = exp.highlights.filter(Boolean).length > 0 ? 1 : 0
        return acc + (filled * 0.7 + hasBullets * 0.3)
      }, 0) / resume.experience.length
    : 0

  const educationComplete = resume.education.length > 0
    ? resume.education.reduce((acc, edu) => {
        const fields = [edu.institution, edu.degree, edu.field_of_study]
        return acc + (fields.filter(Boolean).length / fields.length)
      }, 0) / resume.education.length
    : 0

  const skillsComplete = resume.skills.length >= 3 ? 1 : resume.skills.length / 3

  const projectsComplete = resume.projects.length > 0
    ? resume.projects.reduce((acc, proj) => {
        const fields = [proj.name, proj.description]
        const filled = fields.filter(Boolean).length / fields.length
        const hasTech = proj.technologies.length > 0 ? 1 : 0
        return acc + (filled * 0.6 + hasTech * 0.4)
      }, 0) / resume.projects.length
    : 0

  const certsComplete = resume.certifications.length > 0 ? 1 : 0

  return {
    personal: Math.round(personalComplete * 100),
    summary: Math.round(summaryComplete * 100),
    experience: Math.round(experienceComplete * 100),
    education: Math.round(educationComplete * 100),
    skills: Math.round(skillsComplete * 100),
    projects: Math.round(projectsComplete * 100),
    certifications: Math.round(certsComplete * 100),
  }
}

let saveTimeout: ReturnType<typeof setTimeout> | null = null

function debouncedSave(resume: Resume) {
  if (saveTimeout) clearTimeout(saveTimeout)
  saveTimeout = setTimeout(async () => {
    try {
      await api.patch(`/resumes/${resume.id}/`, resumeToApiData(resume))
    } catch (err) {
      console.error('Failed to save resume:', err)
    }
  }, 800)
}

export const useResumeStore = create<ResumeState>()((set, get) => ({
  currentResume: null,
  resumes: [],
  isEditing: false,
  activeSection: 'personal',
  theme: DEFAULT_THEME,
  isSaving: false,
  lastSavedAt: null,
  autoSaveEnabled: true,
  isLoading: false,
  history: [],
  historyIndex: -1,
  canUndo: false,
  canRedo: false,
  sectionCompletion: {
    personal: 0, summary: 0, experience: 0, education: 0,
    skills: 0, projects: 0, certifications: 0,
  },

  loadResumes: async () => {
    set({ isLoading: true })
    try {
      const data = await api.get<{ results: Record<string, unknown>[] }>('/resumes/')
      const resumes = data.results.map(apiDataToResume)
      set({ resumes, isLoading: false })
    } catch (err) {
      console.error('Failed to load resumes:', err)
      set({ isLoading: false })
    }
  },

  loadResume: async (id: string) => {
    set({ isLoading: true })
    try {
      const data = await api.get<Record<string, unknown>>(`/resumes/${id}/`)
      const resume = apiDataToResume(data)
      set({
        currentResume: resume,
        history: [resume],
        historyIndex: 0,
        canUndo: false,
        canRedo: false,
        sectionCompletion: calculateCompletion(resume),
        isLoading: false,
      })
    } catch (err) {
      console.error('Failed to load resume:', err)
      set({ isLoading: false })
    }
  },

  createResume: async (title: string, template = 'modern') => {
    const data = await api.post<Record<string, unknown>>('/resumes/', {
      title,
      template_id: template,
      parsed_data: {
        personal_info: { first_name: '', last_name: '', email: '', phone: '', location: '' },
        summary: '', experience: [], education: [], skills: [], projects: [], certifications: [],
      },
    })
    const resume = apiDataToResume(data)
    set((state) => ({
      resumes: [resume, ...state.resumes],
      currentResume: resume,
      history: [resume],
      historyIndex: 0,
      canUndo: false,
      canRedo: false,
      sectionCompletion: calculateCompletion(resume),
    }))
    return resume
  },

  deleteResume: async (id: string) => {
    await api.delete(`/resumes/${id}/`)
    set((state) => ({
      resumes: state.resumes.filter((r) => r.id !== id),
      currentResume: state.currentResume?.id === id ? null : state.currentResume,
    }))
  },

  setCurrentResume: (resume) => {
    if (resume) {
      set({
        currentResume: resume,
        history: [resume],
        historyIndex: 0,
        canUndo: false,
        canRedo: false,
        sectionCompletion: calculateCompletion(resume),
      })
    } else {
      set({ currentResume: null, history: [], historyIndex: -1, canUndo: false, canRedo: false })
    }
  },

  setResumes: (resumes) => set({ resumes }),
  setIsEditing: (editing) => set({ isEditing: editing }),
  setActiveSection: (section) => set({ activeSection: section }),
  setTheme: (theme) => set((state) => ({ theme: { ...state.theme, ...theme } })),
  setIsSaving: (saving) => set({ isSaving: saving }),
  setLastSavedAt: (at) => set({ lastSavedAt: at }),
  setAutoSaveEnabled: (enabled) => set({ autoSaveEnabled: enabled }),

  updateResume: (updates) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = { ...state.currentResume, ...updates, updated_at: new Date().toISOString() }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  updatePersonalInfo: (info) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        personal_info: { ...state.currentResume.personal_info, ...info },
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  updateSummary: (summary) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = { ...state.currentResume, summary, updated_at: new Date().toISOString() }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  addExperience: (exp) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        experience: [...state.currentResume.experience, { ...exp, id: generateId() }],
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  updateExperience: (id, exp) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        experience: state.currentResume.experience.map((e) => (e.id === id ? { ...e, ...exp } : e)),
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  removeExperience: (id) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        experience: state.currentResume.experience.filter((e) => e.id !== id),
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  addEducation: (edu) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        education: [...state.currentResume.education, { ...edu, id: generateId() }],
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  updateEducation: (id, edu) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        education: state.currentResume.education.map((e) => (e.id === id ? { ...e, ...edu } : e)),
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  removeEducation: (id) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        education: state.currentResume.education.filter((e) => e.id !== id),
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  addSkill: (skill) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        skills: [...state.currentResume.skills, { ...skill, id: generateId() }],
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  updateSkill: (id, skill) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        skills: state.currentResume.skills.map((s) => (s.id === id ? { ...s, ...skill } : s)),
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  removeSkill: (id) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        skills: state.currentResume.skills.filter((s) => s.id !== id),
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  addProject: (project) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        projects: [...state.currentResume.projects, { ...project, id: generateId() }],
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  updateProject: (id, project) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        projects: state.currentResume.projects.map((p) => (p.id === id ? { ...p, ...project } : p)),
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  removeProject: (id) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        projects: state.currentResume.projects.filter((p) => p.id !== id),
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  addCertification: (cert) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        certifications: [...state.currentResume.certifications, { ...cert, id: generateId() }],
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  updateCertification: (id, cert) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        certifications: state.currentResume.certifications.map((c) =>
          c.id === id ? { ...c, ...cert } : c
        ),
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  removeCertification: (id) =>
    set((state) => {
      if (!state.currentResume) return state
      const updated = {
        ...state.currentResume,
        certifications: state.currentResume.certifications.filter((c) => c.id !== id),
        updated_at: new Date().toISOString(),
      }
      if (state.autoSaveEnabled) debouncedSave(updated)
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), updated]
      if (newHistory.length > 50) newHistory.shift()
      return {
        currentResume: updated,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
        sectionCompletion: calculateCompletion(updated),
      }
    }),

  undo: () =>
    set((state) => {
      if (state.historyIndex <= 0) return state
      const newIndex = state.historyIndex - 1
      const resume = state.history[newIndex]
      if (state.autoSaveEnabled) debouncedSave(resume)
      return {
        currentResume: resume,
        historyIndex: newIndex,
        canUndo: newIndex > 0,
        canRedo: true,
        sectionCompletion: calculateCompletion(resume),
      }
    }),

  redo: () =>
    set((state) => {
      if (state.historyIndex >= state.history.length - 1) return state
      const newIndex = state.historyIndex + 1
      const resume = state.history[newIndex]
      if (state.autoSaveEnabled) debouncedSave(resume)
      return {
        currentResume: resume,
        historyIndex: newIndex,
        canUndo: true,
        canRedo: newIndex < state.history.length - 1,
        sectionCompletion: calculateCompletion(resume),
      }
    }),

  calculateSectionCompletion: () =>
    set((state) => {
      if (!state.currentResume) return state
      return { sectionCompletion: calculateCompletion(state.currentResume) }
    }),

  resetResume: () => {
    set({
      currentResume: null,
      history: [],
      historyIndex: -1,
      canUndo: false,
      canRedo: false,
      sectionCompletion: {
        personal: 0, summary: 0, experience: 0, education: 0,
        skills: 0, projects: 0, certifications: 0,
      },
    })
  },

  exportResume: () => {
    const { currentResume } = get()
    if (currentResume) {
      const data = JSON.stringify(currentResume, null, 2)
      const blob = new Blob([data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${currentResume.title || 'resume'}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  },

  importResume: async (file: File) => {
    const text = await file.text()
    let resume: Resume
    try {
      resume = JSON.parse(text) as Resume
    } catch {
      throw new Error('Invalid JSON file')
    }
    if (!resume || typeof resume !== 'object') {
      throw new Error('Invalid resume format')
    }
    const created = await get().createResume(resume.title || 'Imported Resume', resume.template)
    await get().updateResume({
      personal_info: resume.personal_info,
      summary: resume.summary,
      experience: resume.experience,
      education: resume.education,
      skills: resume.skills,
      projects: resume.projects,
      certifications: resume.certifications,
    })
  },
}))
