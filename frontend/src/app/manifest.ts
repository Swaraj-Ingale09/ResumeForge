import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ResumeForge – AI Resume Builder',
    short_name: 'ResumeForge',
    description:
      'AI-powered resume builder, ATS checker, and career operating system. Build ATS-optimized resumes, get AI feedback, and land your dream job.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#e81d6a',
    orientation: 'portrait-primary',
    categories: ['productivity', 'business', 'utilities'],
    icons: [
      { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
    screenshots: [
      {
        src: '/screenshots/desktop.png',
        sizes: '1280x800',
        type: 'image/png',
        label: 'ResumeForge Dashboard',
      },
      {
        src: '/screenshots/mobile.png',
        sizes: '390x844',
        type: 'image/png',
        label: 'ResumeForge on Mobile',
      },
    ],
  }
}
