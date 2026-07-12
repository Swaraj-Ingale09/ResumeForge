import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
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

  createVersion: (name: string, baseResume?: Resume) => string
  duplicateVersion: (id: string, newName: string) => string
  deleteVersion: (id: string) => void
  renameVersion: (id: string, name: string) => void
  setActiveVersion: (id: string) => void
  updateVersion: (id: string, updates: Partial<ResumeVersion>) => void
  getActiveVersion: () => ResumeVersion | null
  setActiveResume: (resume: Resume) => void
  addTag: (id: string, tag: string) => void
  removeTag: (id: string, tag: string) => void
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

  createVersion: (name, baseResume) => {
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
    return id
  },

  duplicateVersion: (id, newName) => {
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

  deleteVersion: (id) => {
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
