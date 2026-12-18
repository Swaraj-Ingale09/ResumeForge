import type { Metadata } from 'next'
import Link from 'next/link'
import { buildFAQJsonLd, buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  title: 'Free AI Cover Letter Generator – Personalized in Seconds',
  description:
    'Generate a tailored cover letter in seconds with AI. Paste the job description, choose your tone, and get a professional cover letter ready to send. Free cover letter generator online.',
  keywords: [
    'cover letter generator',
    'AI cover letter generator',
    'free cover letter generator',
    'cover letter writer',
    'cover letter maker',
    'automatic cover letter',
    'personalized cover letter',
    'cover letter template',
    'job application cover letter',
    'cover letter AI',
  ],
  alternates: { canonical: `${APP_URL}/cover-letter-generator` },
  openGraph: {
    title: 'Free AI Cover Letter Generator – Personalized in Seconds',
    description: 'Generate a tailored, professional cover letter with AI in seconds.',
    url: `${APP_URL}/cover-letter-generator`,
  },
}

const faq = buildFAQJsonLd([
  {
    question: 'How does the AI cover letter generator work?',
    answer:
      'You paste the job description, provide your resume highlights, and our AI generates a personalized cover letter matching the role, company, and your background in seconds.',
  },
  {
    question: 'Is this cover letter generator free?',
    answer:
      'Yes. You can generate cover letters for free. Premium plans allow unlimited generations and advanced customization options.',
  },
  {
    question: 'Can I customize the generated cover letter?',
    answer:
      'Absolutely. After generation, you can edit every word in our editor, change the tone (formal, conversational, enthusiastic), adjust the length, and add personal anecdotes.',
  },
  {
    question: 'What formats can I export the cover letter in?',
    answer: 'Export as PDF, DOCX, or plain text — ready to attach to any job application.',
  },
])

export default function CoverLetterGeneratorLandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebPageJsonLd({ name: 'AI Cover Letter Generator', description: 'Generate personalized cover letters with AI.', url: '/cover-letter-generator' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([{ name: 'Home', href: '/' }, { name: 'Cover Letter Generator', href: '/cover-letter-generator' }])) }} />

      <main className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 pt-24 pb-20">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-block-lilac/10 px-4 py-1.5 text-xs font-semibold text-block-lilac border border-block-lilac/20">
              🤖 AI-powered · Personalized · 30 seconds
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Generate a Perfect Cover Letter<br />
              <span className="text-gradient">with AI in 30 Seconds</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              Stop spending hours writing cover letters. Paste the job description, and our AI
              generates a tailored, professional cover letter that stands out.
            </p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-foreground px-8 py-4 text-sm font-semibold text-background shadow-lg hover:bg-foreground/90 transition-all"
            >
              Generate My Cover Letter Free →
            </Link>
            <p className="mt-4 text-xs text-muted-foreground">No credit card · Unlimited free generations</p>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
              Cover Letters That Actually Get Responses
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: 'Job-Specific Personalization', desc: 'Our AI reads the job description and tailors every paragraph to match the role, company culture, and requirements.' },
                { title: 'Multiple Tone Options', desc: 'Choose from formal, enthusiastic, conversational, or confident tones to match the company and your personality.' },
                { title: 'Keyword Optimization', desc: 'Critical keywords from the job posting are naturally woven in to satisfy both ATS systems and human readers.' },
                { title: 'Full Editor', desc: 'Every word is yours to edit. Customize the generated draft with our rich text editor.' },
                { title: 'One-Click Export', desc: 'Download as PDF, DOCX, or copy as plain text — ready for any application platform.' },
                { title: 'Unlimited Versions', desc: 'Generate different versions for each application. Never send the same cover letter twice.' },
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
            <h2 className="mb-10 text-center text-3xl font-bold tracking-tight">FAQ</h2>
            <div className="space-y-4">
              {[
                { q: 'How does the AI cover letter generator work?', a: 'Paste the job description, share your background, and our AI writes a tailored cover letter in seconds — matching the role and company voice.' },
                { q: 'Will the cover letter sound like me?', a: 'Yes. You can adjust the tone and style, and edit any part of the draft to make it authentically yours.' },
                { q: 'Does it work for any industry?', a: 'Absolutely. Our AI has been trained on thousands of successful cover letters across tech, finance, healthcare, marketing, and more.' },
                { q: 'Can I save and reuse cover letters?', a: 'Yes. All generated cover letters are saved to your account and can be duplicated and edited for future applications.' },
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
          <h2 className="mb-4 text-3xl font-bold">Write Better Cover Letters in Less Time</h2>
          <p className="mx-auto mb-8 max-w-xl text-background/70">
            Join 50,000+ job seekers using AI to write cover letters that get responses.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-background px-8 py-4 text-sm font-semibold text-foreground shadow-lg hover:bg-background/90 transition-all"
          >
            Generate My First Cover Letter →
          </Link>
        </section>
      </main>
    </>
  )
}
