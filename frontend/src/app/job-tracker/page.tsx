import type { Metadata } from 'next'
import Link from 'next/link'
import { buildFAQJsonLd, buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  title: 'Free Job Application Tracker – Organize Your Job Search',
  description:
    'Track all your job applications in one place. Never miss a follow-up, see your pipeline at a glance, and stay organized during your job search. Free job tracker app.',
  keywords: [
    'job application tracker',
    'job tracker',
    'job search organizer',
    'application tracker',
    'job hunt tracker',
    'job pipeline',
    'track job applications',
    'job application manager',
    'job search app',
    'organize job applications',
  ],
  alternates: { canonical: `${APP_URL}/job-tracker` },
  openGraph: {
    title: 'Free Job Application Tracker – Organize Your Job Search',
    description: 'Track applications, interviews, and offers in one visual pipeline.',
    url: `${APP_URL}/job-tracker`,
  },
}

export default function JobTrackerLandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebPageJsonLd({ name: 'Free Job Application Tracker', description: 'Organize your job search in one visual pipeline.', url: '/job-tracker' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFAQJsonLd([
        { question: 'How do I track job applications?', answer: 'ResumeForge gives you a visual Kanban-style pipeline to track every application from Applied → Interview → Offer. Add notes, deadlines, and contacts for each role.' },
        { question: 'Is the job tracker free?', answer: 'Yes. Track unlimited applications for free.' },
        { question: 'Can I add notes and contacts to applications?', answer: 'Yes. Each application card supports notes, contact details, salary information, and follow-up reminders.' },
      ])) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([{ name: 'Home', href: '/' }, { name: 'Job Tracker', href: '/job-tracker' }])) }} />

      <main className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 pt-24 pb-20">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-block-mint/10 px-4 py-1.5 text-xs font-semibold text-block-mint border border-block-mint/20">
              📋 Visual pipeline · Never miss a follow-up · Free
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Keep Your Job Search<br />
              <span className="text-gradient">Organized & On Track</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              Track every application, interview, and offer in a beautiful visual pipeline.
              Set follow-up reminders and never let an opportunity fall through the cracks.
            </p>
            <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-foreground px-8 py-4 text-sm font-semibold text-background shadow-lg hover:bg-foreground/90 transition-all">
              Start Tracking Free →
            </Link>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">Features</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: 'Kanban Pipeline View', desc: 'Drag applications between Applied, Phone Screen, Interview, Offer, and Rejected stages.' },
                { title: 'Application Notes', desc: 'Add notes, recruiter contacts, and important details to every application.' },
                { title: 'Follow-Up Reminders', desc: 'Set reminders to follow up after applications and interviews. Never ghost an opportunity.' },
                { title: 'Salary Tracking', desc: 'Record salary expectations and offers to compare them at decision time.' },
                { title: 'Stats Dashboard', desc: 'See your response rate, interview rate, and where you are in the funnel.' },
                { title: 'One-Click Apply Notes', desc: 'Quickly log new applications with company, role, date, and link in seconds.' },
              ].map((f) => (
                <div key={f.title} className="rounded-2xl border border-border/40 bg-card/50 p-6">
                  <h3 className="mb-2 font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-foreground py-20 px-4 text-center text-background">
          <h2 className="mb-4 text-3xl font-bold">Take Control of Your Job Search</h2>
          <p className="mx-auto mb-8 max-w-xl text-background/70">Stay organized, follow up consistently, and land the job faster.</p>
          <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-background px-8 py-4 text-sm font-semibold text-foreground shadow-lg hover:bg-background/90 transition-all">
            Start My Job Tracker →
          </Link>
        </section>
      </main>
    </>
  )
}
