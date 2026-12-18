import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import { api } from '@/lib/api'
import type { Resume } from '@/types'

export interface ResumeVersion {
  id: string
  name: string
  resume: Resume
  targetRole?: string
  targetCompany?: string
  jdSnippet?: string
  atsScore?: number
  lastModified: string
  createdAt: string
  tags: string[]
}

export interface ResumeManagerState {
  versions: ResumeVersion[]
  activeVersionId: string | null
  isLoading: boolean

  compareMode: boolean
  compareVersionA: string | null
  compareVersionB: string | null
  setCompareMode: (enabled: boolean) => void
  setCompareVersions: (a: string | null, b: string | null) => void

  createVersion: (name: string, baseResume?: Resume) => Promise<string>
  duplicateVersion: (id: string, newName: string) => Promise<string>
  deleteVersion: (id: string) => Promise<void>
  renameVersion: (id: string, name: string) => void
  setActiveVersion: (id: string) => void
  updateVersion: (id: string, updates: Partial<ResumeVersion>) => void
  getActiveVersion: () => ResumeVersion | null
  setActiveResume: (resume: Resume) => void
  addTag: (id: string, tag: string) => void
  removeTag: (id: string, tag: string) => void
  loadVersions: (resumeId: string) => Promise<void>
}

function createDefaultResume(): Resume {
  return {
    id: uuidv4(),
    user_id: 'local',
    title: 'Untitled Resume',
    template: 'modern',
    personal_info: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      location: '',
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

export const useResumeManagerStore = create<ResumeManagerState>()((set, get) => ({
  versions: [],
  activeVersionId: null,
  isLoading: false,
  compareMode: false,
  compareVersionA: null,
  compareVersionB: null,

  setCompareMode: (enabled) => set({ compareMode: enabled, compareVersionA: null, compareVersionB: null }),
  setCompareVersions: (a, b) => set({ compareVersionA: a, compareVersionB: b }),

  loadVersions: async (resumeId: string) => {
    set({ isLoading: true })
    try {
      const data = await api.get<{ results: Array<{
        id: string
        version_number: number
        snapshot: Record<string, unknown>
        change_notes: string
        metadata: Record<string, unknown>
        created_at: string
      }> }>(`/resumes/${resumeId}/versions/`)
      const versions: ResumeVersion[] = (data.results || []).map((v) => ({
        id: v.id,
        name: v.change_notes || `Version ${v.version_number}`,
        resume: {
          id: resumeId,
          user_id: '',
          title: (v.snapshot.title as string) || 'Untitled',
          template: (v.snapshot.template as string) || 'modern',
          personal_info: (v.snapshot.personal_info as Resume['personal_info']) || { first_name: '', last_name: '', email: '', phone: '', location: '' },
          summary: (v.snapshot.summary as string) || '',
          experience: (v.snapshot.experience as Resume['experience']) || [],
          education: (v.snapshot.education as Resume['education']) || [],
          skills: (v.snapshot.skills as Resume['skills']) || [],
          projects: (v.snapshot.projects as Resume['projects']) || [],
          certifications: (v.snapshot.certifications as Resume['certifications']) || [],
          created_at: v.created_at,
          updated_at: v.created_at,
        } as Resume,
        targetRole: v.metadata.target_role as string | undefined,
        targetCompany: v.metadata.target_company as string | undefined,
        jdSnippet: v.metadata.jd_snippet as string | undefined,
        atsScore: v.metadata.ats_score as number | undefined,
        lastModified: v.created_at,
        createdAt: v.created_at,
        tags: (v.metadata.tags as string[]) || [],
      }))
      set({ versions, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  createVersion: async (name, baseResume) => {
    const id = uuidv4()
    const now = new Date().toISOString()
    const version: ResumeVersion = {
      id,
      name,
      resume: baseResume ? { ...baseResume, id: uuidv4(), created_at: now, updated_at: now } : createDefaultResume(),
      lastModified: now,
      createdAt: now,
      tags: [],
    }
    set((state) => ({
      versions: [...state.versions, version],
      activeVersionId: id,
    }))

    // Persist to backend if we have a resume ID
    const resume = version.resume
    if (resume.id && resume.user_id !== 'local') {
      try {
        await api.post(`/resumes/${resume.id}/create_version/`, {
          change_notes: name,
          snapshot: resume,
        })
      } catch {
        // Version created locally even if backend fails
      }
    }

    return id
  },

  duplicateVersion: async (id, newName) => {
    const source = get().versions.find((v) => v.id === id)
    if (!source) return ''
    const newId = uuidv4()
    const now = new Date().toISOString()
    const duplicate: ResumeVersion = {
      ...source,
      id: newId,
      name: newName,
      resume: { ...source.resume, id: uuidv4(), created_at: now, updated_at: now },
      lastModified: now,
      createdAt: now,
      tags: [...source.tags],
    }
    set((state) => ({
      versions: [...state.versions, duplicate],
      activeVersionId: newId,
    }))
    return newId
  },

  deleteVersion: async (id) => {
    set((state) => {
      const filtered = state.versions.filter((v) => v.id !== id)
      const needsNewActive = state.activeVersionId === id
      return {
        versions: filtered,
        activeVersionId: needsNewActive ? (filtered[0]?.id ?? null) : state.activeVersionId,
      }
    })
  },

  renameVersion: (id, name) => {
    set((state) => ({
      versions: state.versions.map((v) =>
        v.id === id ? { ...v, name, lastModified: new Date().toISOString() } : v
      ),
    }))
  },

  setActiveVersion: (id) => {
    set({ activeVersionId: id })
  },

  updateVersion: (id, updates) => {
    set((state) => ({
      versions: state.versions.map((v) =>
        v.id === id
          ? { ...v, ...updates, lastModified: new Date().toISOString() }
          : v
      ),
    }))
  },

  getActiveVersion: () => {
    const state = get()
    return state.versions.find((v) => v.id === state.activeVersionId) ?? null
  },

  setActiveResume: (resume) => {
    set((state) => {
      if (!state.activeVersionId) return state
      return {
        versions: state.versions.map((v) =>
          v.id === state.activeVersionId
            ? { ...v, resume, lastModified: new Date().toISOString() }
            : v
        ),
      }
    })
  },

  addTag: (id, tag) => {
    set((state) => ({
      versions: state.versions.map((v) =>
        v.id === id && !v.tags.includes(tag)
          ? { ...v, tags: [...v.tags, tag], lastModified: new Date().toISOString() }
          : v
      ),
    }))
  },

  removeTag: (id, tag) => {
    set((state) => ({
      versions: state.versions.map((v) =>
        v.id === id
          ? { ...v, tags: v.tags.filter((t) => t !== tag), lastModified: new Date().toISOString() }
          : v
      ),
    }))
  },
}))
