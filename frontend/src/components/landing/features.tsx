'use client'

import * as React from 'react'
import Link from 'next/link'
import { motion, useInView } from 'framer-motion'
import { CinematicReveal, SplitTextReveal } from '@/components/ui/animated'
import { Button } from '@/components/ui/button'
import {
  FileText, Brain, Briefcase, Globe, BarChart3, Palette,
  ArrowRight, Sparkles, TrendingUp, Users, Star, Zap,
} from 'lucide-react'

const showcaseFeatures = [
  {
    icon: FileText,
    tag: 'Resume Builder',
    title: 'Drag, drop, and impress.',
    description: 'Build stunning resumes with our intuitive builder. Choose from expert-designed templates, customize every detail, and export as PDF in seconds.',
    color: 'accent-magenta',
    gradient: 'from-accent-magenta/10 via-block-lilac/5 to-transparent',
    mockup: 'builder',
  },
  {
    icon: Brain,
    tag: 'AI Analysis',
    description: 'Our AI scans your resume against job descriptions and gives you a detailed score with actionable improvement suggestions.',
    title: 'Know your score before you apply.',
    color: 'block-lilac',
    gradient: 'from-block-lilac/10 via-accent-magenta/5 to-transparent',
    mockup: 'analysis',
  },
  {
    icon: Briefcase,
    tag: 'Job Tracker',
    title: 'Never miss a follow-up.',
    description: 'Track every application, interview, and offer in one beautiful dashboard. Visualize your pipeline and stay organized.',
    color: 'block-lime',
    gradient: 'from-block-lime/10 via-block-mint/5 to-transparent',
    mockup: 'tracker',
  },
]

function BuilderMockup() {
  return (
    <div className="relative rounded-xl border border-border/30 bg-card/60 backdrop-blur overflow-hidden">
      <div className="flex items-center gap-1.5 border-b border-border/20 px-3 py-2">
        <div className="h-2 w-2 rounded-full bg-red-400/70" />
        <div className="h-2 w-2 rounded-full bg-yellow-400/70" />
        <div className="h-2 w-2 rounded-full bg-green-400/70" />
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-accent-magenta/15 flex items-center justify-center">
            <FileText className="h-4 w-4 text-accent-magenta" />
          </div>
          <div className="space-y-1">
            <div className="h-2.5 w-24 rounded bg-foreground/15" />
            <div className="h-1.5 w-32 rounded bg-muted-foreground/10" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {['bg-block-lime/10 border-block-lime/20', 'bg-block-lilac/10 border-block-lilac/20', 'bg-block-mint/10 border-block-mint/20'].map((c, i) => (
            <div key={i} className={`h-12 rounded-lg border ${c} flex items-center justify-center`}>
              <div className="h-1.5 w-8 rounded bg-current/10" />
            </div>
          ))}
        </div>
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded bg-muted/20" />
          <div className="h-1.5 w-3/4 rounded bg-muted/15" />
          <div className="h-1.5 w-5/6 rounded bg-muted/10" />
        </div>
      </div>
    </div>
  )
}

function AnalysisMockup() {
  const score = 92
  const radius = 40
  const circ = 2 * Math.PI * radius

  return (
    <div className="relative rounded-xl border border-border/30 bg-card/60 backdrop-blur overflow-hidden p-5">
      <div className="text-center mb-4">
        <div className="relative inline-flex">
          <svg width="100" height="100" className="-rotate-90">
            <circle cx="50" cy="50" r={radius} fill="none" stroke="hsl(var(--border) / 0.2)" strokeWidth="5" />
            <circle
              cx="50" cy="50" r={radius} fill="none"
              stroke="hsl(var(--block-lilac))" strokeWidth="5" strokeLinecap="round"
              strokeDasharray={circ} strokeDashoffset={circ * 0.08}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-black font-[family-name:var(--font-display)]">{score}</span>
            <span className="text-[8px] uppercase tracking-wider text-muted-foreground">Score</span>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        {[
          { label: 'Keywords', pct: 95, color: 'bg-block-lime' },
          { label: 'Format', pct: 88, color: 'bg-block-lilac' },
          { label: 'Content', pct: 90, color: 'bg-accent-magenta' },
        ].map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-[9px] mb-0.5">
              <span className="text-muted-foreground">{item.label}</span>
              <span className="font-medium">{item.pct}%</span>
            </div>
            <div className="h-1 rounded-full bg-muted/30 overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${item.color}`}
                initial={{ width: 0 }}
                whileInView={{ width: `${item.pct}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function TrackerMockup() {
  const columns = [
    { title: 'Applied', count: 12, color: 'accent-magenta', items: ['Google SWE', 'Meta PM'] },
    { title: 'Interview', count: 5, color: 'block-lilac', items: ['Apple Design', 'Netflix Data'] },
    { title: 'Offer', count: 2, color: 'block-lime', items: ['Spotify Eng'] },
  ]

  return (
    <div className="relative rounded-xl border border-border/30 bg-card/60 backdrop-blur overflow-hidden">
      <div className="flex items-center justify-between border-b border-border/20 px-3 py-2">
        <div className="text-[10px] font-semibold">Job Pipeline</div>
        <div className="text-[9px] text-muted-foreground">19 applications</div>
      </div>
      <div className="grid grid-cols-3 gap-px bg-border/10">
        {columns.map((col) => (
          <div key={col.title} className="bg-card/40 p-2.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{col.title}</span>
              <span className={`text-[9px] font-bold text-${col.color}`}>{col.count}</span>
            </div>
            <div className="space-y-1.5">
              {col.items.map((item) => (
                <div key={item} className="rounded-md bg-muted/30 px-2 py-1.5 text-[9px] font-medium border border-border/20">
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const mockups: Record<string, React.ReactNode> = {
  builder: <BuilderMockup />,
  analysis: <AnalysisMockup />,
  tracker: <TrackerMockup />,
}

function FeatureShowcase({ feature, index }: { feature: typeof showcaseFeatures[0]; index: number }) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const isReversed = index % 2 !== 0

  return (
    <div ref={ref} className="relative">
      <div className={`grid gap-8 lg:gap-16 items-center lg:grid-cols-2 ${isReversed ? 'lg:direction-rtl' : ''}`}>
        {/* Text side */}
        <motion.div
          className={`space-y-5 ${isReversed ? 'lg:order-2 lg:text-left' : ''}`}
          initial={{ opacity: 0, x: isReversed ? 40 : -40 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ direction: 'ltr' }}
        >
          <div className={`inline-flex items-center gap-2 rounded-full bg-${feature.color}/10 px-3.5 py-1.5 border border-${feature.color}/20`}>
            <feature.icon className={`h-3.5 w-3.5 text-${feature.color}`} />
            <span className={`text-xs font-semibold text-${feature.color}`}>{feature.tag}</span>
          </div>

          <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight font-[family-name:var(--font-display)] leading-tight">
            {feature.title}
          </h3>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-md">
            {feature.description}
          </p>

          <Link href="/register">
            <motion.div
              whileHover={{ x: 4 }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-foreground group"
            >
              <span>Try it free</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </motion.div>
          </Link>
        </motion.div>

        {/* Mockup side */}
        <motion.div
          className={`${isReversed ? 'lg:order-1' : ''}`}
          initial={{ opacity: 0, x: isReversed ? -40 : 40, scale: 0.95 }}
          animate={isInView ? { opacity: 1, x: 0, scale: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          style={{ direction: 'ltr' }}
        >
          <div className={`relative rounded-2xl bg-gradient-to-br ${feature.gradient} p-1`}>
            <div className="rounded-xl overflow-hidden">
              {mockups[feature.mockup]}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

const miniFeatures = [
  { icon: Globe, title: 'Portfolio Showcase', desc: 'Share your work with a professional link.', color: 'block-pink' },
  { icon: BarChart3, title: 'Career Roadmap', desc: 'Data-driven skill gap analysis.', color: 'block-coral' },
  { icon: Palette, title: 'Cover Letters', desc: 'AI-tailored letters for every application.', color: 'accent-magenta' },
]

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-mesh opacity-20" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="mb-20 sm:mb-28 text-center">
          <CinematicReveal>
            <span className="mb-5 inline-block rounded-full bg-block-lilac/10 px-4 py-1.5 text-xs font-semibold text-block-lilac border border-block-lilac/20">
              Features
            </span>
          </CinematicReveal>
          <SplitTextReveal as="h2" className="mb-5 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight" delay={0.1}>
            Everything you need to land the job
          </SplitTextReveal>
          <CinematicReveal delay={0.3}>
            <p className="mx-auto max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
              From resume creation to job tracking, we have all the tools you need in one beautiful platform.
            </p>
          </CinematicReveal>
        </div>

        {/* Large showcase features */}
        <div className="space-y-24 sm:space-y-32">
          {showcaseFeatures.map((feature, i) => (
            <FeatureShowcase key={feature.tag} feature={feature} index={i} />
          ))}
        </div>

        {/* Mini features grid */}
        <div className="mt-24 sm:mt-32 grid gap-4 sm:grid-cols-3">
          {miniFeatures.map((feat, i) => (
            <CinematicReveal key={feat.title} delay={i * 0.1}>
              <div className="group relative rounded-2xl border border-border/30 bg-card/40 p-6 transition-all duration-500 hover:border-border/50 hover:bg-card/60">
                <div className={`mb-3 inline-flex items-center justify-center rounded-xl bg-${feat.color}/10 p-2.5`}>
                  <feat.icon className={`h-4 w-4 text-${feat.color}`} />
                </div>
                <h4 className="mb-1.5 text-sm font-bold font-[family-name:var(--font-display)]">{feat.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{feat.desc}</p>
              </div>
            </CinematicReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
