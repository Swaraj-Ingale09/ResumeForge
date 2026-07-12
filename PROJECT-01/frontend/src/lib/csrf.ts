/**
 * CSRF token management.
 * Reads the csrftoken cookie and attaches it to unsafe requests.
 */

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null
  return null
}

export function getCsrfToken(): string | null {
  return getCookie('csrftoken')
}

export function csrfFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const method = options.method?.toUpperCase() || 'GET'
  const unsafeMethods = ['POST', 'PUT', 'PATCH', 'DELETE']

  const headers = new Headers(options.headers)

  if (unsafeMethods.includes(method)) {
    const token = getCsrfToken()
    if (token) {
      headers.set('X-CSRFToken', token)
    }
  }

  return fetch(url, {
    ...options,
    headers,
    credentials: 'include', // Send cookies with cross-origin requests
  })
}
