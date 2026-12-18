/**
 * Security headers configuration.
 * Used in middleware and next.config.ts.
 */

export const SECURITY_HEADERS = {
  // Prevent XSS attacks
  'X-XSS-Protection': '1; mode=block',
  // Prevent MIME sniffing
  'X-Content-Type-Options': 'nosniff',
  // Prevent clickjacking
  'X-Frame-Options': 'DENY',
  // Referrer policy
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  // Permissions policy (disable unnecessary browser features)
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  // HSTS (only in production over HTTPS)
  // 'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
} as const

export const CSP_DIRECTIVES = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'", "'unsafe-eval'"], // Next.js dev needs unsafe-eval
  styleSrc: ["'self'", "'unsafe-inline'"], // Tailwind needs unsafe-inline
  imgSrc: ["'self'", 'data:', 'https:'],
  fontSrc: ["'self'"],
  connectSrc: ["'self'", 'http://localhost:8000', 'http://localhost:11434'],
  frameSrc: ["'none'"],
  objectSrc: ["'none'"],
  baseUri: ["'self'"],
  formAction: ["'self'"],
  frameAncestors: ["'none'"],
  upgradeInsecureRequests: [],
}

export function getCspHeader(): string {
  return Object.entries(CSP_DIRECTIVES)
    .map(([key, values]) => {
      if (values.length === 0) return key
      return `${key} ${values.join(' ')}`
    })
    .join('; ')
}
