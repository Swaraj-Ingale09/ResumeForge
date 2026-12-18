import type { Metadata } from 'next'
import Link from 'next/link'
import { buildFAQJsonLd, buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  title: 'AI Interview Coach – Practice & Ace Any Job Interview',
  description:
    'Prepare for job interviews with AI-powered mock interviews. Get real interview questions for your role, practice answers, and receive instant feedback. Free interview prep tool.',
  keywords: [
    'interview prep',
    'interview coach',
    'AI interview practice',
    'mock interview',
    'interview questions',
    'job interview practice',
    'interview feedback',
    'behavioral interview prep',
    'technical interview practice',
    'interview simulator',
  ],
  alternates: { canonical: `${APP_URL}/interview-prep` },
  openGraph: {
    title: 'AI Interview Coach – Practice & Ace Any Job Interview',
    description: 'AI-powered mock interviews, real questions for your role, and instant feedback.',
    url: `${APP_URL}/interview-prep`,
  },
}

const faq = buildFAQJsonLd([
  { question: 'How does the AI interview coach work?', answer: 'You tell it your target role and company. It generates real interview questions for that specific position, listens to your answers, and gives you detailed feedback on content, clarity, and delivery.' },
  { question: 'What types of interview questions does it cover?', answer: 'Behavioral (STAR method), technical, situational, and role-specific questions — all customized to your industry and target position.' },
  { question: 'Can it help with technical interviews?', answer: 'Yes. For software engineers, data scientists, and other technical roles, it generates coding concepts, system design, and domain-specific questions with model answers.' },
  { question: 'Is interview prep free?', answer: 'Yes. You can practice with AI interview questions for free. Premium unlocks unlimited sessions and more detailed feedback reports.' },
])

export default function InterviewPrepLandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebPageJsonLd({ name: 'AI Interview Coach', description: 'Practice and ace any job interview with AI.', url: '/interview-prep' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([{ name: 'Home', href: '/' }, { name: 'Interview Prep', href: '/interview-prep' }])) }} />

      <main className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 pt-24 pb-20">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-block-lilac/10 px-4 py-1.5 text-xs font-semibold text-block-lilac border border-block-lilac/20">
              🎤 Role-specific questions · Instant AI feedback
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Ace Your Next Interview<br />
              <span className="text-gradient">with AI Coaching</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              Practice real interview questions for your exact role. Get instant feedback on your
              answers. Walk in confident, walk out with an offer.
            </p>
            <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-foreground px-8 py-4 text-sm font-semibold text-background shadow-lg hover:bg-foreground/90 transition-all">
              Start Practicing Free →
            </Link>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">What You Get</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: 'Role-Specific Questions', desc: 'Questions tailored to your exact job title, company, and industry — not generic filler.' },
                { title: 'Behavioral Interview Practice', desc: 'Master the STAR method with guided practice on the most common behavioral questions.' },
                { title: 'Instant AI Feedback', desc: 'Get scored on clarity, relevance, and depth with specific tips to improve each answer.' },
                { title: 'Technical Interview Prep', desc: 'Coding concepts, system design, and domain questions for technical roles.' },
                { title: 'Model Answers', desc: 'See strong example answers for each question to benchmark your responses.' },
                { title: 'Progress Tracking', desc: 'Track improvement across sessions and know exactly where to focus.' },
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
          <h2 className="mb-4 text-3xl font-bold">Land the Offer with Confident Answers</h2>
          <p className="mx-auto mb-8 max-w-xl text-background/70">Practice until perfect — then show up ready on the real day.</p>
          <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-background px-8 py-4 text-sm font-semibold text-foreground shadow-lg hover:bg-background/90 transition-all">
            Start My Interview Prep →
          </Link>
        </section>
      </main>
    </>
  )
}
