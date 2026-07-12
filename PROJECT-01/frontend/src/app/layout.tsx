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
})

const inter = Inter({
  variable: '--font-body',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  title: {
    default: 'ResumeForge | Build Your Perfect Resume',
    template: '%s | ResumeForge',
  },
  description: 'AI-powered resume builder, analyzer, and career operating system. Build ATS-optimized resumes, get AI feedback, track job applications, and land your dream job.',
  keywords: ['resume builder', 'AI resume', 'ATS resume', 'job tracker', 'cover letter', 'career tools', 'resume analyzer', 'interview coach'],
  authors: [{ name: 'ResumeForge' }],
  creator: 'ResumeForge',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'ResumeForge',
    title: 'ResumeForge | Build Your Perfect Resume',
    description: 'AI-powered resume builder, analyzer, and career operating system. Build ATS-optimized resumes, get AI feedback, and land your dream job.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'ResumeForge' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ResumeForge | Build Your Perfect Resume',
    description: 'AI-powered resume builder, analyzer, and career operating system.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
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
