import type { MetadataRoute } from 'next'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/register',
          '/login',
          '/resume-builder',
          '/ats-resume-checker',
          '/ai-resume-builder',
          '/cover-letter-generator',
          '/resume-templates',
          '/interview-prep',
          '/skill-gap-analysis',
          '/salary-negotiation',
          '/job-tracker',
        ],
        disallow: [
          '/dashboard/',
          '/resume/builder/',
          '/resume/analyze/',
          '/jobs/',
          '/portfolio/',
          '/interview/',
          '/skill-gap/',
          '/github/',
          '/linkedin/',
          '/settings/',
          '/ats-simulator/',
          '/analysis/',
          '/achievements/',
          '/battle/',
          '/career-roadmap/',
          '/salary-coach/',
          '/templates/',
          '/roast/',
          '/shared/',
          '/api/',
          '/_next/',
        ],
      },
      // Block AI training bots
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'CCBot', 'anthropic-ai', 'Claude-Web'],
        disallow: ['/'],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
    host: APP_URL,
  }
}
