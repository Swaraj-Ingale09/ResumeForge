import type { Metadata } from 'next'
import Link from 'next/link'
import { buildFAQJsonLd, buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://resumeforge.dev'

export const metadata: Metadata = {
  title: 'Salary Negotiation Coach – Know Your Worth & Negotiate Confidently',
  description:
    'Free AI salary negotiation coach. Get market salary data for your role, generate negotiation scripts, and practice salary conversations with AI to maximize your compensation.',
  keywords: [
    'salary negotiation',
    'salary negotiation tips',
    'how to negotiate salary',
    'salary coach',
    'negotiate job offer',
    'salary calculator',
    'market salary data',
    'compensation negotiation',
    'salary negotiation scripts',
    'how much to ask for salary',
  ],
  alternates: { canonical: `${APP_URL}/salary-negotiation` },
  openGraph: {
    title: 'Salary Negotiation Coach – Know Your Worth & Negotiate Confidently',
    description: 'AI salary coach with market data, negotiation scripts, and practice sessions.',
    url: `${APP_URL}/salary-negotiation`,
  },
}

export default function SalaryNegotiationLandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebPageJsonLd({ name: 'Salary Negotiation Coach', description: 'Know your worth and negotiate confidently with AI.', url: '/salary-negotiation' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFAQJsonLd([
        { question: 'How should I negotiate my salary?', answer: 'Research market rates for your role and location, present data to justify your ask, and practice your delivery. ResumeForge provides all three: market data, scripts, and AI practice sessions.' },
        { question: 'What is a fair salary to ask for?', answer: 'Our salary coach gives you real market data for your exact role, experience level, and location — so you know exactly what fair market value looks like before you negotiate.' },
        { question: 'Is the salary negotiation coach free?', answer: 'Yes. Basic salary insights and negotiation tips are free. Premium unlocks detailed market data reports and unlimited AI practice sessions.' },
      ])) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([{ name: 'Home', href: '/' }, { name: 'Salary Negotiation', href: '/salary-negotiation' }])) }} />

      <main className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 pt-24 pb-20">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-block-coral/10 px-4 py-1.5 text-xs font-semibold text-block-coral border border-block-coral/20">
              💰 Market data · Scripts · AI practice
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Stop Leaving Money on the Table.<br />
              <span className="text-gradient">Negotiate Like a Pro.</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              Know your market value, get AI-generated negotiation scripts, and practice salary
              conversations until you feel completely confident. On average, users negotiate
              $8,000–$15,000 more.
            </p>
            <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-foreground px-8 py-4 text-sm font-semibold text-background shadow-lg hover:bg-foreground/90 transition-all">
              Start Negotiating Smarter →
            </Link>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">Your Full Negotiation Toolkit</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: 'Real Market Salary Data', desc: 'See what people in your exact role, city, and experience level are actually being paid.' },
                { title: 'AI Negotiation Scripts', desc: 'Get word-for-word scripts for every scenario: initial offer, counter-offer, competing offer, and more.' },
                { title: 'Practice Mode', desc: 'Role-play salary conversations with AI. Get coached on your phrasing and confidence.' },
                { title: 'Offer Comparison', desc: 'Compare multiple offers side-by-side including salary, equity, benefits, and growth potential.' },
                { title: 'Email Templates', desc: 'Pre-written negotiation emails ready to send — just fill in the numbers.' },
                { title: 'Total Compensation Calculator', desc: 'Calculate the true value of any offer including salary, equity, PTO, health benefits, and perks.' },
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
          <h2 className="mb-4 text-3xl font-bold">You Deserve to Be Paid What You're Worth</h2>
          <p className="mx-auto mb-8 max-w-xl text-background/70">Get the data, scripts, and confidence to negotiate your best offer.</p>
          <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-background px-8 py-4 text-sm font-semibold text-foreground shadow-lg hover:bg-background/90 transition-all">
            Start My Salary Negotiation →
          </Link>
        </section>
      </main>
    </>
  )
}
