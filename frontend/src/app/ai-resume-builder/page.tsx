import type { Metadata } from 'next'
import Link from 'next/link'
import { buildFAQJsonLd, buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  title: 'AI Resume Builder – Write a Job-Winning Resume with Artificial Intelligence',
  description:
    'The most advanced AI resume builder. Get AI-written bullet points, real-time ATS scoring, and tailored suggestions for every job. Build a standout resume in minutes — free.',
  keywords: [
    'AI resume builder',
    'artificial intelligence resume',
    'AI powered resume',
    'ChatGPT resume builder',
    'machine learning resume builder',
    'AI resume writer',
    'smart resume builder',
    'resume AI',
    'GPT resume',
    'automated resume builder',
  ],
  alternates: { canonical: `${APP_URL}/ai-resume-builder` },
  openGraph: {
    title: 'AI Resume Builder – Write a Job-Winning Resume with AI',
    description: 'The most advanced AI resume builder. Get AI-written bullet points and real-time ATS scoring.',
    url: `${APP_URL}/ai-resume-builder`,
  },
}

export default function AIResumeBuilderLandingPage() {
  const faq = buildFAQJsonLd([
    { question: 'Can AI write my resume for me?', answer: 'Yes. ResumeForge AI can generate professional bullet points, summaries, and skills sections based on your job title, experience level, and target role. You review and edit everything.' },
    { question: 'Is AI-generated resume content original?', answer: 'Yes. Our AI generates unique content for every user based on their specific background — it is not copied or templated.' },
    { question: 'Will recruiters know my resume was AI-assisted?', answer: 'No. The AI provides a strong starting point that you customize and make your own. The final resume reflects your unique experience and voice.' },
    { question: 'How is this different from ChatGPT resume builders?', answer: 'ResumeForge is purpose-built for resumes — with ATS checking, keyword optimization, real-time scoring, job description matching, and professional templates, all integrated together.' },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebPageJsonLd({ name: 'AI Resume Builder', description: 'Write a job-winning resume with AI.', url: '/ai-resume-builder' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([{ name: 'Home', href: '/' }, { name: 'AI Resume Builder', href: '/ai-resume-builder' }])) }} />

      <main className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 pt-24 pb-20">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent-magenta/10 px-4 py-1.5 text-xs font-semibold text-accent-magenta border border-accent-magenta/20">
              🧠 Powered by advanced AI models
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              The AI Resume Builder<br />
              <span className="text-gradient">That Thinks Like a Recruiter</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              AI that writes impactful bullet points, scores your resume in real time, and tailors
              everything to the exact job you want. Not just any AI — a career-specific AI.
            </p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-foreground px-8 py-4 text-sm font-semibold text-background shadow-lg hover:bg-foreground/90 transition-all"
            >
              Try AI Resume Builder Free →
            </Link>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">AI Features That Set You Apart</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: 'AI Bullet Point Writer', desc: 'Describe what you did and our AI rewrites it as a powerful, quantified, action-verb-led bullet point.' },
                { title: 'Professional Summary Generator', desc: 'Generate a compelling professional summary tailored to your target role in one click.' },
                { title: 'Job Description Analysis', desc: 'Paste any job posting and our AI maps the requirements to your experience, highlighting gaps and strengths.' },
                { title: 'Keyword Injection', desc: 'AI identifies missing keywords from the job description and naturally incorporates them into your resume.' },
                { title: 'Skills Recommender', desc: 'Based on your experience and target role, AI suggests relevant skills you may have overlooked.' },
                { title: 'Real-Time ATS Score', desc: 'See your ATS compatibility score update as you type. Fix issues before you apply.' },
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
          <h2 className="mb-4 text-3xl font-bold">Let AI Write Your Resume Today</h2>
          <p className="mx-auto mb-8 max-w-xl text-background/70">
            Join 100,000+ professionals who used AI to write better resumes faster.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-background px-8 py-4 text-sm font-semibold text-foreground shadow-lg hover:bg-background/90 transition-all"
          >
            Build My AI Resume Free →
          </Link>
        </section>
      </main>
    </>
  )
}
