import type { Metadata } from 'next'
import { generateMetadata as buildSeoMetadata } from '@/lib/seo'
import LoginClient from './login-client'

export const metadata: Metadata = buildSeoMetadata({
  title: 'Sign In to ResumeForge',
  description:
    'Sign in to your ResumeForge account to access your AI resume builder, ATS checker, job tracker, and all career tools.',
  keywords: ['resume builder login', 'sign in ResumeForge', 'resume tools login'],
  canonical: '/login',
  noIndex: true,
})

export default function LoginPage() {
  return <LoginClient />
}
