/**
 * Next.js proxy (formerly middleware) for security headers.
 * Renamed from middleware.ts → proxy.ts per Next.js 16 convention.
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getCspHeader } from '@/lib/security'

const SECURITY_HEADERS: Record<string, string> = {
  'X-XSS-Protection': '1; mode=block',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}

export function proxy(request: NextRequest) {
  const response = NextResponse.next()

  // Add security headers
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value)
  }

  // Apply CSP headers
  let csp = getCspHeader()
  if (process.env.NODE_ENV === 'production') {
    csp = csp.replace(/'unsafe-eval'/g, '').replace(/\s+/g, ' ').trim()
  }
  response.headers.set('Content-Security-Policy', csp)

  // CSRF protection: check Origin header on unsafe methods
  const method = request.method.toUpperCase()
  const unsafeMethods = ['POST', 'PUT', 'PATCH', 'DELETE']

  if (unsafeMethods.includes(method)) {
    const origin = request.headers.get('origin')
    const host = request.headers.get('host')

    // Block requests from unknown origins
    if (origin && host && !origin.includes(host)) {
      const isDev = process.env.NODE_ENV === 'development'
      const isLocalhost = origin.includes('localhost')

      if (!isDev || !isLocalhost) {
        return NextResponse.json(
          { error: 'CSRF validation failed' },
          { status: 403 }
        )
      }
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}
