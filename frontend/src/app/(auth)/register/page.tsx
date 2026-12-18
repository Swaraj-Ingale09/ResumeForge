import type { Metadata } from 'next'
import { generateMetadata as buildSeoMetadata } from '@/lib/seo'
import RegisterClient from './register-client'

export const metadata: Metadata = buildSeoMetadata({
  title: 'Create Free Account – AI Resume Builder',
  description:
    'Create your free ResumeForge account and start building ATS-optimized resumes with AI. No credit card required. Get your first resume ready in 5 minutes.',
  keywords: [
    'free resume builder signup',
    'create resume account',
    'AI resume builder free',
    'resume builder register',
  ],
  canonical: '/register',
  noIndex: true,
})

export default function RegisterPage() {
  return <RegisterClient />
}
