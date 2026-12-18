import type { Metadata } from 'next'
import Link from 'next/link'
import {
  buildFAQJsonLd,
  buildHowToJsonLd,
  buildBreadcrumbJsonLd,
  buildWebPageJsonLd,
} from '@/lib/seo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  title: 'Free Online Resume Builder – Create a Resume in 5 Minutes',
  description:
    'Build a professional resume in 5 minutes with our free AI-powered resume builder. 50+ ATS-friendly templates, real-time feedback, and one-click PDF export. No sign-up required to start.',
  keywords: [
    'resume builder',
    'free resume builder',
    'online resume builder',
    'resume maker',
    'professional resume builder',
    'easy resume builder',
    'ATS resume builder',
    'resume creator',
    'resume generator',
    'job resume builder',
  ],
  alternates: { canonical: `${APP_URL}/resume-builder` },
  openGraph: {
    title: 'Free Online Resume Builder – Create a Resume in 5 Minutes',
    description:
      'Build a professional, ATS-optimized resume in minutes. 50+ templates, AI writing help, one-click PDF export.',
    url: `${APP_URL}/resume-builder`,
    // og:image is generated at runtime by src/app/opengraph-image.tsx.
  },
}

const faq = buildFAQJsonLd([
  {
    question: 'How do I build a resume online for free?',
    answer:
      'With ResumeForge, simply choose a template, fill in your information, and download your resume as a PDF — completely free. No credit card needed.',
  },
  {
    question: 'What makes a good resume builder?',
    answer:
      'A good resume builder offers ATS-friendly templates, real-time feedback, AI-powered writing suggestions, and easy PDF export. ResumeForge combines all of these.',
  },
  {
    question: 'Can I use ResumeForge without creating an account?',
    answer:
      'You can start building immediately. Creating a free account lets you save, edit, and access your resumes from any device.',
  },
  {
    question: 'How long does it take to build a resume?',
    answer:
      'Most users complete their first resume in under 10 minutes using our guided builder and AI writing assistant.',
  },
])

const howTo = buildHowToJsonLd({
  name: 'How to Build a Professional Resume Online',
  description: 'Create a job-winning resume using the ResumeForge online resume builder.',
  steps: [
    { name: 'Pick a template', text: 'Browse our library of 50+ ATS-friendly resume templates.' },
    { name: 'Enter your details', text: 'Add work history, skills, and education — or let AI help write it.' },
    { name: 'Optimize your resume', text: 'Paste a job description to get instant keyword suggestions and an ATS score.' },
    { name: 'Download as PDF', text: 'Export your polished resume with one click — pixel-perfect every time.' },
  ],
})

const breadcrumb = buildBreadcrumbJsonLd([
  { name: 'Home', href: '/' },
  { name: 'Resume Builder', href: '/resume-builder' },
])

const webPage = buildWebPageJsonLd({
  name: 'Free Online Resume Builder',
  description: 'Build a professional, ATS-optimized resume in minutes with AI.',
  url: '/resume-builder',
})

export default function ResumeBuilderLandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPage) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <main className="min-h-screen bg-background">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 pt-24 pb-20">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent-magenta/10 px-4 py-1.5 text-xs font-semibold text-accent-magenta border border-accent-magenta/20">
              ✨ Trusted by 100,000+ job seekers
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Build a Professional Resume<br />
              <span className="text-gradient">in 5 Minutes – Free</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              AI-powered resume builder with 50+ ATS-friendly templates. Get real-time feedback,
              beat resume screeners, and land more interviews.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-foreground px-8 py-4 text-sm font-semibold text-background shadow-lg hover:bg-foreground/90 transition-all"
              >
                Build My Resume Free →
              </Link>
              <Link
                href="/resume-templates"
                className="inline-flex items-center gap-2 rounded-xl border border-border px-8 py-4 text-sm font-semibold hover:bg-muted/30 transition-all"
              >
                Browse Templates
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">No credit card required · Cancel anytime</p>
          </div>
        </section>

        {/* Features grid */}
        <section className="py-20 px-4">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
              Everything You Need to Land the Job
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: '50+ ATS-Friendly Templates', desc: 'Every template is tested against real ATS systems. Your resume will get through to human reviewers.' },
                { title: 'AI Writing Assistant', desc: 'Stuck on wording? Our AI suggests impactful bullet points tailored to your industry.' },
                { title: 'Real-Time ATS Score', desc: 'See your ATS score update as you type. Know exactly where to improve before you apply.' },
                { title: 'One-Click PDF Export', desc: 'Download a pixel-perfect PDF instantly. No formatting breaks, no surprises.' },
                { title: 'Job Description Matching', desc: 'Paste any job listing and get keyword suggestions to maximize your match rate.' },
                { title: 'Multiple Versions', desc: 'Create tailored versions for different roles. Manage all resumes from one dashboard.' },
              ].map((f) => (
                <div key={f.title} className="rounded-2xl border border-border/40 bg-card/50 p-6">
                  <h3 className="mb-2 font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="bg-muted/20 py-20 px-4">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="mb-12 text-3xl font-bold tracking-tight">How It Works</h2>
            <ol className="grid gap-8 sm:grid-cols-4">
              {[
                { n: '1', title: 'Pick a template', desc: 'Choose from 50+ ATS-friendly designs' },
                { n: '2', title: 'Add your info', desc: 'Fill in details or import from LinkedIn' },
                { n: '3', title: 'Optimize with AI', desc: 'Get instant score and keyword tips' },
                { n: '4', title: 'Download PDF', desc: 'Export and apply with confidence' },
              ].map((step) => (
                <li key={step.n} className="flex flex-col items-center text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-magenta/10 text-lg font-bold text-accent-magenta">
                    {step.n}
                  </div>
                  <h3 className="mb-1 font-semibold">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20 px-4">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-10 text-center text-3xl font-bold tracking-tight">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {[
                { q: 'Is the resume builder completely free?', a: 'Yes! You can build, edit, and download resumes for free. Premium plans unlock unlimited resumes and advanced AI features.' },
                { q: 'Will my resume pass ATS systems?', a: 'All our templates are ATS-optimized. Our built-in ATS checker also scores your resume so you know it will pass before you send it.' },
                { q: 'Can I import my existing resume?', a: 'Yes — upload a PDF or DOCX and our parser will import all your information automatically.' },
                { q: 'How many templates are available?', a: 'We offer 50+ professional templates across Modern, Classic, Creative, Technical, and Executive categories.' },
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

        {/* CTA */}
        <section className="bg-foreground py-20 px-4 text-center text-background">
          <h2 className="mb-4 text-3xl font-bold">Start Building Your Resume Today</h2>
          <p className="mx-auto mb-8 max-w-xl text-background/70">
            Join 100,000+ professionals who landed better jobs with ResumeForge.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-background px-8 py-4 text-sm font-semibold text-foreground shadow-lg hover:bg-background/90 transition-all"
          >
            Create My Free Resume →
          </Link>
        </section>
      </main>
    </>
  )
}
