import type { Metadata } from 'next'
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google'
import { Providers } from '@/components/layout/providers'
import { ThemeProvider } from '@/components/layout/theme-provider'
import { CustomCursor } from '@/components/ui/custom-cursor'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
  preload: true,
})

const inter = Inter({
  variable: '--font-body',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
  preload: true,
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  preload: false,
})

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),

  title: {
    default: 'ResumeForge – #1 AI Resume Builder & ATS Optimizer',
    template: '%s | ResumeForge',
  },

  description:
    'Build ATS-optimized resumes in minutes with AI. Get instant feedback, beat resume screeners, generate cover letters, track applications, and land your dream job. Free to start.',

  keywords: [
    'resume builder',
    'AI resume builder',
    'ATS resume checker',
    'free resume builder',
    'online resume builder',
    'resume templates',
    'cover letter generator',
    'ATS friendly resume',
    'job application tracker',
    'resume analyzer',
    'interview coach',
    'skill gap analysis',
    'resume maker',
    'professional resume',
    'resume optimizer',
    'career tools',
    'LinkedIn optimizer',
    'salary negotiation',
    'resume feedback',
    'resume score',
  ],

  authors: [{ name: 'ResumeForge', url: APP_URL }],
  creator: 'ResumeForge',
  publisher: 'ResumeForge',
  generator: 'Next.js',
  applicationName: 'ResumeForge',
  referrer: 'origin-when-cross-origin',
  category: 'Career & Professional Development',

  // ── Canonical & alternates ──────────────────────────────────────────────
  alternates: {
    canonical: APP_URL,
    languages: {
      'en-US': APP_URL,
    },
  },

  // ── Open Graph ──────────────────────────────────────────────────────────
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'ResumeForge',
    url: APP_URL,
    title: 'ResumeForge – #1 AI Resume Builder & ATS Optimizer',
    description:
      'Build ATS-optimized resumes in minutes with AI. Beat resume screeners, generate cover letters, track applications, and land your dream job. Free to start.',
    // og:image / twitter:image are generated at runtime by the file
    // conventions src/app/opengraph-image.tsx and src/app/twitter-image.tsx.
  },

  // ── Twitter / X ─────────────────────────────────────────────────────────
  twitter: {
    card: 'summary_large_image',
    site: '@ResumeForge',
    creator: '@ResumeForge',
    title: 'ResumeForge – #1 AI Resume Builder & ATS Optimizer',
    description:
      'Build ATS-optimized resumes in minutes with AI. Free resume builder, ATS checker, cover letters & job tracker.',
  },

  // ── Icons ───────────────────────────────────────────────────────────────
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },

  // ── Robots ──────────────────────────────────────────────────────────────
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // ── Verification ────────────────────────────────────────────────────────
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '',
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || '',
    other: {
      'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION || '',
    },
  },

  // ── App-specific ────────────────────────────────────────────────────────
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'ResumeForge',
  },

  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <CustomCursor />
        <ThemeProvider>
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}
