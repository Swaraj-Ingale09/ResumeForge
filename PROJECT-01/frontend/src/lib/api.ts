const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('rf_access_token')
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem('rf_refresh_token')
  if (!refreshToken) return null

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken }),
    })

    if (res.ok) {
      const json = await res.json()
      const data = json.data || json
      localStorage.setItem('rf_access_token', data.access)
      if (data.refresh) {
        localStorage.setItem('rf_refresh_token', data.refresh)
      }
      return data.access
    }
  } catch {}

  return null
}

async function getAuthHeaders(): Promise<HeadersInit> {
  const headers: HeadersInit = { 'Content-Type': 'application/json' }
  let token = getAccessToken()

  if (!token) {
    token = await refreshAccessToken()
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  return headers
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = await getAuthHeaders()
  const url = `${API_BASE_URL}${endpoint}`
  const response = await fetch(url, { ...options, headers: { ...headers, ...options.headers } })

  if (response.status === 401) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      const retryHeaders: HeadersInit = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${newToken}`,
      }
      const retryResponse = await fetch(url, { ...options, headers: { ...retryHeaders, ...options.headers } })
      if (retryResponse.ok) {
        if (retryResponse.status === 204) return undefined as T
        const json = await retryResponse.json()
        return (json.data ?? json) as T
      }
    }
    localStorage.removeItem('rf_access_token')
    localStorage.removeItem('rf_refresh_token')
    throw new Error('Session expired. Please log in again.')
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }))
    throw new Error(error.message || error.detail || `HTTP ${response.status}`)
  }

  if (response.status === 204) return undefined as T
  const json = await response.json()
  return (json.data ?? json) as T
}

const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504])

async function requestWithRetry<T>(
  endpoint: string,
  options: RequestInit = {},
  retries = 2,
  backoffMs = 1500,
): Promise<T> {
  let lastError: Error | null = null

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await request<T>(endpoint, options)
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err))

      const msg = lastError.message.toLowerCase()
      const isRetryable =
        RETRYABLE_STATUS_CODES.has(parseInt(msg.replace(/\D/g, ''))) ||
        msg.includes('network') ||
        msg.includes('timeout') ||
        msg.includes('fetch') ||
        msg.includes('econnreset') ||
        msg.includes('econnrefused') ||
        msg.includes('502') ||
        msg.includes('503') ||
        msg.includes('504') ||
        msg.includes('429')

      if (!isRetryable || attempt >= retries) {
        break
      }

      const wait = backoffMs * Math.pow(2, attempt)
      await new Promise((resolve) => setTimeout(resolve, wait))
    }
  }

  throw lastError
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint),

  post: <T>(endpoint: string, data?: unknown) =>
    request<T>(endpoint, { method: 'POST', body: data ? JSON.stringify(data) : undefined }),

  put: <T>(endpoint: string, data: unknown) =>
    request<T>(endpoint, { method: 'PUT', body: JSON.stringify(data) }),

  patch: <T>(endpoint: string, data: unknown) =>
    request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(data) }),

  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),

  postWithRetry: <T>(endpoint: string, data?: unknown, options?: { retries?: number; backoffMs?: number }) =>
    requestWithRetry<T>(
      endpoint,
      { method: 'POST', body: data ? JSON.stringify(data) : undefined },
      options?.retries ?? 2,
      options?.backoffMs ?? 1500,
    ),
}
