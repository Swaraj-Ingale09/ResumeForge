import type { Metadata } from 'next'
import { HomePageClient } from './home-client'
import {
  buildWebApplicationJsonLd,
  buildOrganizationJsonLd,
  buildFAQJsonLd,
  buildHowToJsonLd,
  buildProductJsonLd,
  buildSoftwareApplicationJsonLd,
} from '@/lib/seo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  title: 'ResumeForge – #1 AI Resume Builder & ATS Optimizer',
  description:
    'Build ATS-optimized resumes in minutes with AI. Get instant feedback, beat resume screeners, generate cover letters, track applications, and land your dream job. Free to start.',
  alternates: {
    canonical: APP_URL,
  },
  openGraph: {
    url: APP_URL,
    title: 'ResumeForge – #1 AI Resume Builder & ATS Optimizer',
    description:
      'Build ATS-optimized resumes in minutes with AI. Beat resume screeners, generate cover letters, track applications, and land your dream job.',
    // og:image is generated at runtime by src/app/opengraph-image.tsx.
  },
}

const faqData = buildFAQJsonLd([
  {
    question: 'What is ResumeForge?',
    answer:
      'ResumeForge is an AI-powered resume builder and career platform that helps you create ATS-optimized resumes, generate cover letters, track job applications, practice interview questions, and analyze skill gaps — all in one place.',
  },
  {
    question: 'Is ResumeForge free?',
    answer:
      'Yes! ResumeForge offers a free plan that lets you create up to 3 resumes and access basic features. Premium plans with unlimited resumes, all AI features, and advanced templates start at $9/month.',
  },
  {
    question: 'How does the ATS resume checker work?',
    answer:
      'Our ATS checker scans your resume against any job description, scores keyword match rate, formatting compliance, and content quality — then gives you specific, actionable recommendations to improve your score and pass automated screeners.',
  },
  {
    question: 'Can ResumeForge generate a cover letter?',
    answer:
      'Absolutely. ResumeForge uses AI to generate personalized cover letters tailored to specific job descriptions. You can customize the tone, length, and style, then export as PDF or DOCX.',
  },
  {
    question: 'What resume templates does ResumeForge offer?',
    answer:
      'We offer a library of professionally designed, ATS-friendly templates across categories including Modern, Classic, Creative, Technical, and Executive — all fully customizable.',
  },
  {
    question: 'Does ResumeForge work with LinkedIn?',
    answer:
      'Yes. Our LinkedIn optimizer analyzes your profile and gives you specific recommendations to improve visibility in recruiter searches and increase profile views.',
  },
  {
    question: 'How is ResumeForge different from other resume builders?',
    answer:
      'ResumeForge is the only all-in-one career platform combining AI resume building, real-time ATS scoring, job tracking, interview coaching, skill gap analysis, salary negotiation coaching, and portfolio building — all with no fluff and instant results.',
  },
])

const howToData = buildHowToJsonLd({
  name: 'How to Build an ATS-Optimized Resume with ResumeForge',
  description: 'Create a professional, ATS-friendly resume in 4 simple steps using ResumeForge AI.',
  steps: [
    {
      name: 'Choose a template',
      text: 'Browse ATS-friendly resume templates and select the one that fits your industry.',
    },
    {
      name: 'Add your information',
      text: 'Fill in your work experience, education, skills, and projects — or import from LinkedIn or PDF.',
    },
    {
      name: 'Optimize with AI',
      text: 'Paste a job description and let our AI analyze your resume, score it, and suggest targeted improvements.',
    },
    {
      name: 'Export and apply',
      text: 'Download your resume as a perfectly formatted PDF or DOCX, ready to submit to any ATS system.',
    },
  ],
})

export default function HomePage() {
  return (
    <>
      {/* Structured Data – multiple JSON-LD blocks */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebApplicationJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildOrganizationJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildProductJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSoftwareApplicationJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToData) }}
      />

      {/* Interactive client component */}
      <HomePageClient />
    </>
  )
}
