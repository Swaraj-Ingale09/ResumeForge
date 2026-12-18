import type { Metadata } from 'next'
import Link from 'next/link'
import { buildFAQJsonLd, buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  title: 'Free ATS Resume Checker – Score Your Resume Instantly',
  description:
    'Check if your resume passes ATS systems for free. Get an instant ATS score, keyword analysis, and actionable fixes to beat resume screeners and land more interviews.',
  keywords: [
    'ATS resume checker',
    'ATS score checker',
    'ATS resume scanner',
    'resume ATS check',
    'applicant tracking system checker',
    'ATS friendly resume checker',
    'resume keyword checker',
    'ATS resume test',
    'free ATS checker',
    'ATS optimization',
  ],
  alternates: { canonical: `${APP_URL}/ats-resume-checker` },
  openGraph: {
    title: 'Free ATS Resume Checker – Score Your Resume Instantly',
    description: 'Get your resume ATS score instantly. Find and fix issues before you apply.',
    url: `${APP_URL}/ats-resume-checker`,
  },
}

const faq = buildFAQJsonLd([
  {
    question: 'What is an ATS resume checker?',
    answer:
      'An ATS (Applicant Tracking System) resume checker scans your resume the same way automated hiring software does — checking for keyword matches, formatting issues, and readability problems that could prevent human eyes from ever seeing your application.',
  },
  {
    question: 'Why is ATS optimization important?',
    answer:
      'Over 98% of Fortune 500 companies use ATS software. If your resume is not ATS-optimized, it may be automatically rejected before a recruiter sees it — even if you are perfectly qualified for the role.',
  },
  {
    question: 'How do I improve my ATS resume score?',
    answer:
      'To improve your ATS score: use keywords from the job description, avoid tables and images, use standard section headings, save as PDF or DOCX, and use a clean single-column layout. ResumeForge checks all of these automatically.',
  },
  {
    question: 'Is this ATS checker free?',
    answer:
      'Yes. ResumeForge offers a free ATS check with keyword analysis, a score, and basic recommendations. Premium plans unlock unlimited checks and deep AI analysis.',
  },
])

export default function ATSCheckerLandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebPageJsonLd({ name: 'Free ATS Resume Checker', description: 'Check if your resume passes ATS systems instantly.', url: '/ats-resume-checker' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([{ name: 'Home', href: '/' }, { name: 'ATS Resume Checker', href: '/ats-resume-checker' }])) }} />

      <main className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 pt-24 pb-20">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-block-lime/10 px-4 py-1.5 text-xs font-semibold text-block-mint border border-block-lime/20">
              ⚡ Instant results — no upload required
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Is Your Resume<br />
              <span className="text-gradient">ATS-Friendly?</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              98% of Fortune 500 companies use ATS software. Check your resume score in seconds,
              see exactly what's failing, and fix it before you apply.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-foreground px-8 py-4 text-sm font-semibold text-background shadow-lg hover:bg-foreground/90 transition-all"
              >
                Check My Resume Free →
              </Link>
              <Link
                href="/resume-builder"
                className="inline-flex items-center gap-2 rounded-xl border border-border px-8 py-4 text-sm font-semibold hover:bg-muted/30 transition-all"
              >
                Build ATS Resume
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
              What Our ATS Checker Analyzes
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: 'Keyword Match Rate', desc: 'Compare your resume keywords against the job description to find missing terms recruiters are scanning for.' },
                { title: 'Format Compliance', desc: 'Detect tables, images, headers/footers, and other elements that break ATS parsing.' },
                { title: 'Section Detection', desc: 'Verify that ATS systems can correctly identify your work history, education, and skills sections.' },
                { title: 'Contact Parsability', desc: 'Ensure your name, email, phone, and location are readable by automated systems.' },
                { title: 'File Format Check', desc: 'Validate that your PDF or DOCX file is cleanly formatted and extractable.' },
                { title: 'Readability Score', desc: 'Measure language clarity and bullet point impact to ensure your content resonates with recruiters.' },
              ].map((f) => (
                <div key={f.title} className="rounded-2xl border border-border/40 bg-card/50 p-6">
                  <h3 className="mb-2 font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-muted/20 py-20 px-4">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-10 text-center text-3xl font-bold tracking-tight">FAQ: ATS Resume Checker</h2>
            <div className="space-y-4">
              {[
                { q: 'What is an ATS resume checker?', a: 'It scans your resume the same way hiring software does — checking keyword matches, formatting, and readability.' },
                { q: 'Why is my ATS score low?', a: 'Common causes: missing keywords from the job description, using tables or graphics, unclear section headers, or saving as an incompatible file format.' },
                { q: 'What ATS score do I need?', a: 'Aim for 80+ to reliably pass most ATS systems. Our checker gives targeted tips to get you there.' },
                { q: 'Does ResumeForge fix ATS issues automatically?', a: 'Yes — after showing you the issues, our AI can rewrite sections and restructure your resume to fix them.' },
              ].map((item) => (
                <details key={item.q} className="group rounded-xl border border-border/40 bg-card/50 px-5 py-4">
                  <summary className="cursor-pointer font-medium list-none flex items-center justify-between">
                    {item.q}
                    <span className="ml-2 text-muted-foreground transition-transform group-open:rotate-180">▼</span>
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-foreground py-20 px-4 text-center text-background">
          <h2 className="mb-4 text-3xl font-bold">Don't Let ATS Filter You Out</h2>
          <p className="mx-auto mb-8 max-w-xl text-background/70">
            Check your resume now and make sure it reaches human reviewers.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-background px-8 py-4 text-sm font-semibold text-foreground shadow-lg hover:bg-background/90 transition-all"
          >
            Check My ATS Score Free →
          </Link>
        </section>
      </main>
    </>
  )
}
