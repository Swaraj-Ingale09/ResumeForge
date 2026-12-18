/**
 * API client for ResumeForge.
 *
 * Cookie-based JWT: all requests include credentials: 'include'
 * so the browser automatically sends the HTTP-only auth cookies.
 * No Authorization header management needed.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

const AUTH_ENDPOINTS_WITHOUT_REFRESH = new Set([
  '/auth/login/',
  '/auth/register/',
  '/auth/refresh/',
])

let refreshRequest: Promise<boolean> | null = null

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T

  const body = await response.text()
  let json: unknown
  if (body) {
    try {
      json = JSON.parse(body)
    } catch {
      json = body
    }
  }

  if (!response.ok) {
    const errorMessage = isRecord(json)
      ? json.message ?? json.error ?? json.detail
      : json
    let message =
      typeof errorMessage === 'string'
        ? errorMessage
        : isRecord(json)
          ? JSON.stringify(json)
          : undefined
    if (response.status === 429) {
      const retryAfter = isRecord(json) ? Number(json.retry_after) : NaN
      const retrySeconds = Number(response.headers.get('Retry-After')) || retryAfter
      if (message && Number.isFinite(retrySeconds) && retrySeconds > 0) {
        const retryMinutes = Math.ceil(retrySeconds / 60)
        message = `${message} Please try again in ${retryMinutes} minute${retryMinutes === 1 ? '' : 's'}.`
      }
    }
    throw new Error(
      message
        ? message
        : `HTTP ${response.status}`,
    )
  }

  if (isRecord(json) && 'data' in json) return json.data as T
  return json as T
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (response.status === 401 && !AUTH_ENDPOINTS_WITHOUT_REFRESH.has(endpoint)) {
    const refreshed = await tryRefresh()
    if (!refreshed) {
      throw new Error('Session expired. Please log in again.')
    }

    const retryResponse = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })
    if (retryResponse.status === 401) {
      throw new Error('Session expired. Please log in again.')
    }
    return parseResponse<T>(retryResponse)
  }

  return parseResponse<T>(response)
}

async function tryRefresh(): Promise<boolean> {
  if (!refreshRequest) {
    refreshRequest = (async () => {
      const response = await fetch(`${API_BASE_URL}/auth/refresh/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      })
      if (response.status === 401) return false
      await parseResponse(response)
      return true
    })().finally(() => {
      refreshRequest = null
    })
  }
  return refreshRequest
}

const RETRYABLE_STATUS_CODES = new Set([500, 502, 503, 504])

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
        msg.includes('504')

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

  postForm: <T>(endpoint: string, formData: FormData) =>
    request<T>(endpoint, {
      method: 'POST',
      body: formData,
      headers: {},
    }),
}
