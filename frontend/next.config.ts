import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  allowedDevOrigins: ['localhost', '127.0.0.1', '*.localhost', '192.168.1.5'],

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 86400,
  },

  // ── Performance & SEO headers ──────────────────────────────────────────
  async headers() {
    return [
      {
        // Cache static assets aggressively
        source: '/_next/static/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // Cache images
        source: '/_next/image(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      },
      {
        // SEO files — allow crawlers
        source: '/(sitemap.xml|robots.txt|manifest.webmanifest)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' },
        ],
      },
      {
        // Apply to all public routes
        source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
        headers: [
          // Security headers that also help with SEO trust signals
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },

  // ── Redirects for SEO (handle old/alternate URLs) ────────────────────
  async redirects() {
    return [
      // Trailing slash canonicalization
      {
        source: '/resume-builder/',
        destination: '/resume-builder',
        permanent: true,
      },
      {
        source: '/ats-resume-checker/',
        destination: '/ats-resume-checker',
        permanent: true,
      },
      {
        source: '/cover-letter-generator/',
        destination: '/cover-letter-generator',
        permanent: true,
      },
      {
        source: '/resume-templates/',
        destination: '/resume-templates',
        permanent: true,
      },
      // Alternate URL aliases -> canonical
      {
        source: '/ats-checker',
        destination: '/ats-resume-checker',
        permanent: true,
      },
      {
        source: '/ai-resume',
        destination: '/ai-resume-builder',
        permanent: true,
      },
      {
        source: '/cover-letter',
        destination: '/cover-letter-generator',
        permanent: true,
      },
      // NOTE: `/templates` is a real dashboard route and must NOT be
      // redirected here — Next redirects run before routing and would break it.
    ]
  },

  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'date-fns',
      'recharts',
      'framer-motion',
      'zustand',
      '@dnd-kit/core',
      '@dnd-kit/sortable',
      '@dnd-kit/utilities',
    ],
  },

  serverExternalPackages: ['pdfjs-dist', 'mammoth', '@react-pdf/renderer'],
}

export default nextConfig
