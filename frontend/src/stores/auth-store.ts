/**
 * Auth store for ResumeForge.
 *
 * Cookie-based JWT: tokens live in HTTP-only cookies set by the backend.
 * The frontend never sees or manages the raw tokens — it only calls
 * the API with credentials: 'include' and the browser sends cookies
 * automatically.
 */

import { create } from 'zustand'
import type { User } from '@/types'
import { api } from '@/lib/api'

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, fullName: string) => Promise<void>
  signOut: () => Promise<void>
  initialize: () => Promise<void>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseUser(payload: unknown): User {
  const envelope = isRecord(payload) ? payload : {}
  const nestedData = envelope.data
  const nestedUser =
    isRecord(nestedData) && 'user' in nestedData ? nestedData.user : undefined
  const candidate = envelope.user ?? nestedUser ?? nestedData ?? payload
  if (!isRecord(candidate)) {
    throw new Error('The authentication response did not contain a valid user.')
  }
  const data = candidate
  if (
    typeof data.id !== 'string' ||
    typeof data.email !== 'string' ||
    typeof data.created_at !== 'string' ||
    typeof data.updated_at !== 'string'
  ) {
    throw new Error('The authentication response did not contain a valid user.')
  }

  return {
    id: data.id,
    email: data.email,
    full_name:
      (typeof data.full_name === 'string' && data.full_name) ||
      `${typeof data.first_name === 'string' ? data.first_name : ''} ${typeof data.last_name === 'string' ? data.last_name : ''}`.trim(),
    avatar_url: typeof data.avatar_url === 'string' ? data.avatar_url : undefined,
    created_at: data.created_at,
    updated_at: data.updated_at,
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  signIn: async (email, password) => {
    const response = await api.post<unknown>('/auth/login/', { email, password })
    const user = parseUser(response)
    set({ user, isAuthenticated: true, isLoading: false })
  },

  signUp: async (email, password, fullName) => {
    const [firstName, ...lastParts] = fullName.split(' ')
    const lastName = lastParts.join(' ')

    const response = await api.post<unknown>('/auth/register/', {
      email,
      password,
      username: email.split('@')[0],
      first_name: firstName,
      last_name: lastName,
    })
    const user = parseUser(response)
    set({ user, isAuthenticated: true, isLoading: false })
  },

  signOut: async () => {
    try {
      await api.post('/auth/logout/')
    } catch {
      // Even if the server call fails, clear local state
    }
    set({ user: null, isAuthenticated: false })
  },

  initialize: async () => {
    try {
      const response = await api.get<unknown>('/auth/me/')
      const user = parseUser(response)
      set({ user, isAuthenticated: true, isLoading: false })
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false })
    }
  },
}))
