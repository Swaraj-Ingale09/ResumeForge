import type { Metadata } from 'next'
import Link from 'next/link'
import { buildFAQJsonLd, buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  title: 'Skill Gap Analysis – Find Out Exactly What Skills You Are Missing',
  description:
    'Free AI skill gap analysis for your target role. Compare your current skills against job requirements, identify exactly what you are missing, and get a learning plan to close the gap.',
  keywords: [
    'skill gap analysis',
    'skills gap',
    'career skill gap',
    'missing skills for job',
    'skills assessment',
    'career development',
    'upskilling recommendations',
    'job skills gap',
    'career readiness',
    'skills to learn',
  ],
  alternates: { canonical: `${APP_URL}/skill-gap-analysis` },
  openGraph: {
    title: 'Skill Gap Analysis – Find Out Exactly What Skills You Are Missing',
    description: 'Free AI skill gap analysis. Know exactly what to learn to land your dream job.',
    url: `${APP_URL}/skill-gap-analysis`,
  },
}

export default function SkillGapLandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebPageJsonLd({ name: 'Skill Gap Analysis', description: 'Find the skills you need to land your target role.', url: '/skill-gap-analysis' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFAQJsonLd([
        { question: 'What is a skill gap analysis?', answer: 'A skill gap analysis compares the skills you currently have against the skills required for a target role, then identifies exactly what you need to learn to qualify.' },
        { question: 'How do I do a skill gap analysis for my career?', answer: 'With ResumeForge, paste your resume and a target job description. Our AI automatically identifies your existing skills, the required skills, and exactly what you need to learn.' },
        { question: 'Is the skill gap analysis free?', answer: 'Yes. Basic skill gap analysis is free. Premium unlocks detailed learning recommendations and market intelligence data.' },
      ])) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([{ name: 'Home', href: '/' }, { name: 'Skill Gap Analysis', href: '/skill-gap-analysis' }])) }} />

      <main className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 pt-24 pb-20">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-block-lime/10 px-4 py-1.5 text-xs font-semibold text-block-mint border border-block-lime/20">
              📊 AI-powered · Role-specific · Free
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Discover Exactly What Skills<br />
              <span className="text-gradient">You Need to Land the Role</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              Stop guessing what skills to learn. Our AI compares your resume to the job requirements
              and gives you a precise roadmap of what to build next.
            </p>
            <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-foreground px-8 py-4 text-sm font-semibold text-background shadow-lg hover:bg-foreground/90 transition-all">
              Analyze My Skill Gap Free →
            </Link>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">What You Get</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: 'Side-by-Side Skill Comparison', desc: 'See your current skills vs. required skills in a clear visual breakdown.' },
                { title: 'Missing Skills List', desc: 'Know exactly which skills are most critical to develop for your target role.' },
                { title: 'Learning Recommendations', desc: 'Curated courses, resources, and certifications to close each identified gap.' },
                { title: 'Career Trajectory Insights', desc: 'Understand how your current profile aligns with different career paths.' },
                { title: 'Market Intelligence', desc: 'See which skills are trending in the job market for your field.' },
                { title: 'Progress Tracking', desc: 'Add new skills as you learn them and watch your gap close over time.' },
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
          <h2 className="mb-4 text-3xl font-bold">Stop Guessing. Start Growing.</h2>
          <p className="mx-auto mb-8 max-w-xl text-background/70">Know exactly what to learn to qualify for the job you want.</p>
          <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-background px-8 py-4 text-sm font-semibold text-foreground shadow-lg hover:bg-background/90 transition-all">
            Run My Skill Gap Analysis →
          </Link>
        </section>
      </main>
    </>
  )
}
