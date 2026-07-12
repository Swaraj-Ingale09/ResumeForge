import { create } from 'zustand'
import type { User } from '@/types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

interface AuthTokens {
  access: string
  refresh: string
}

interface AuthState {
  user: User | null
  tokens: AuthTokens | null
  isLoading: boolean
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, fullName: string) => Promise<void>
  signOut: () => Promise<void>
  initialize: () => Promise<void>
  getAccessToken: () => string | null
  refreshAccessToken: () => Promise<string | null>
}

function getStoredTokens(): AuthTokens | null {
  if (typeof window === 'undefined') return null
  try {
    const access = localStorage.getItem('rf_access_token')
    const refresh = localStorage.getItem('rf_refresh_token')
    if (access && refresh) return { access, refresh }
  } catch {}
  return null
}

function storeTokens(tokens: AuthTokens) {
  localStorage.setItem('rf_access_token', tokens.access)
  localStorage.setItem('rf_refresh_token', tokens.refresh)
}

function clearTokens() {
  localStorage.removeItem('rf_access_token')
  localStorage.removeItem('rf_refresh_token')
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  tokens: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  signIn: async (email, password) => {
    const res = await fetch(`${API_BASE_URL}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
      const error = await res.json().catch(() => ({ detail: 'Login failed' }))
      throw new Error(error.detail || 'Invalid credentials')
    }

    const json = await res.json()
    const data = json.data || json
    const tokens: AuthTokens = { access: data.access, refresh: data.refresh }
    storeTokens(tokens)

    set({ tokens, isAuthenticated: true, isLoading: false })

    // Fetch user profile (non-blocking — auth is already confirmed via tokens)
    try {
      const userRes = await fetch(`${API_BASE_URL}/users/me/`, {
        headers: { Authorization: `Bearer ${tokens.access}` },
      })

      if (userRes.ok) {
        const json = await userRes.json()
        const userData = json.data || json
        const user: User = {
          id: userData.id,
          email: userData.email,
          full_name: userData.full_name || `${userData.first_name || ''} ${userData.last_name || ''}`.trim(),
          avatar_url: userData.avatar_url,
          created_at: userData.created_at,
          updated_at: userData.updated_at,
        }
        set({ user })
      }
    } catch {
      // Profile fetch failed — user is still authenticated via tokens
    }
  },

  signUp: async (email, password, fullName) => {
    const [firstName, ...lastParts] = fullName.split(' ')
    const lastName = lastParts.join(' ')

    const res = await fetch(`${API_BASE_URL}/users/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        username: email.split('@')[0],
        first_name: firstName,
        last_name: lastName,
      }),
    })

    if (!res.ok) {
      const error = await res.json().catch(() => ({ detail: 'Registration failed' }))
      const message = error.detail || error.error || Object.values(error).flat().join(', ') || 'Registration failed'
      throw new Error(message)
    }

    const json = await res.json()
    const data = json.data || json
    const tokens: AuthTokens = { access: data.tokens.access, refresh: data.tokens.refresh }
    storeTokens(tokens)

    const user: User = {
      id: data.user.id,
      email: data.user.email,
      full_name: data.user.full_name || fullName,
      avatar_url: data.user.avatar_url,
      created_at: data.user.created_at,
      updated_at: data.user.updated_at,
    }

    set({ tokens, user, isAuthenticated: true, isLoading: false })
  },

  signOut: async () => {
    clearTokens()
    set({ user: null, tokens: null, isAuthenticated: false })
  },

  initialize: async () => {
    try {
      const tokens = getStoredTokens()
      if (!tokens) {
        set({ isLoading: false })
        return
      }

      // Tokens exist — consider user authenticated
      set({ tokens, isAuthenticated: true, isLoading: false })

      // Try to fetch user profile
      const res = await fetch(`${API_BASE_URL}/users/me/`, {
        headers: { Authorization: `Bearer ${tokens.access}` },
      })

      if (res.ok) {
        const json = await res.json()
        const userData = json.data || json
        const user: User = {
          id: userData.id,
          email: userData.email,
          full_name: userData.full_name || `${userData.first_name || ''} ${userData.last_name || ''}`.trim(),
          avatar_url: userData.avatar_url,
          created_at: userData.created_at,
          updated_at: userData.updated_at,
        }
        set({ user })
      } else if (res.status === 401) {
        // Token expired, try refresh
        const newToken = await get().refreshAccessToken()
        if (newToken) {
          const retryRes = await fetch(`${API_BASE_URL}/users/me/`, {
            headers: { Authorization: `Bearer ${newToken}` },
          })
          if (retryRes.ok) {
            const retryJson = await retryRes.json()
            const userData = retryJson.data || retryJson
            const user: User = {
              id: userData.id,
              email: userData.email,
              full_name: userData.full_name || `${userData.first_name || ''} ${userData.last_name || ''}`.trim(),
              avatar_url: userData.avatar_url,
              created_at: userData.created_at,
              updated_at: userData.updated_at,
            }
            set({ user })
          } else {
            clearTokens()
            set({ user: null, isAuthenticated: false })
          }
        } else {
          clearTokens()
          set({ user: null, isAuthenticated: false })
        }
      }
      // Non-401 errors: keep user authenticated via tokens
    } catch {
      set({ isLoading: false })
    }
  },

  getAccessToken: () => {
    return getStoredTokens()?.access || null
  },

  refreshAccessToken: async () => {
    const tokens = getStoredTokens()
    if (!tokens?.refresh) return null

    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: tokens.refresh }),
      })

      if (res.ok) {
        const json = await res.json()
        const data = json.data || json
        const newTokens: AuthTokens = { access: data.access, refresh: data.refresh || tokens.refresh }
        storeTokens(newTokens)
        set({ tokens: newTokens })
        return newTokens.access
      }
    } catch {}

    return null
  },
}))
