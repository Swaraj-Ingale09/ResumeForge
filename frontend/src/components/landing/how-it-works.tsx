'use client'

import * as React from 'react'
import { motion, useInView } from 'framer-motion'
import { CinematicReveal, SplitTextReveal } from '@/components/ui/animated'
import { Upload, Wand2, Rocket, Trophy, ArrowDown } from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Import or Create',
    description: 'Start from scratch or upload your existing resume. Our AI instantly parses and enhances your content.',
    color: 'block-lime',
    gradient: 'from-block-lime to-block-mint',
    mockupContent: 'upload',
  },
  {
    number: '02',
    icon: Wand2,
    title: 'AI Optimization',
    description: 'Our AI analyzes your resume against industry standards and job descriptions, suggesting improvements in real-time.',
    color: 'block-lilac',
    gradient: 'from-block-lilac to-accent-magenta',
    mockupContent: 'optimize',
  },
  {
    number: '03',
    icon: Rocket,
    title: 'Apply with Confidence',
    description: 'Track applications, generate cover letters, and get real-time feedback on your job search strategy.',
    color: 'block-mint',
    gradient: 'from-block-mint to-block-lime',
    mockupContent: 'apply',
  },
  {
    number: '04',
    icon: Trophy,
    title: 'Land the Job',
    description: 'Join thousands of professionals who have successfully landed their dream jobs using ResumeForge.',
    color: 'block-pink',
    gradient: 'from-block-pink to-block-coral',
    mockupContent: 'land',
  },
]

function StepMockup({ type }: { type: string }) {
  if (type === 'upload') {
    return (
      <div className="rounded-lg border border-border/20 bg-card/50 p-3 space-y-2">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-block-lime/20 flex items-center justify-center">
            <Upload className="h-3 w-3 text-block-lime" />
          </div>
          <div className="h-1.5 w-20 rounded bg-muted/30" />
        </div>
        <div className="border border-dashed border-border/30 rounded-md p-3 text-center">
          <div className="text-[8px] text-muted-foreground">Drop resume or click to upload</div>
        </div>
      </div>
    )
  }
  if (type === 'optimize') {
    return (
      <div className="rounded-lg border border-border/20 bg-card/50 p-3 space-y-2">
        <div className="flex items-center gap-2">
          <SparkleIcon className="h-3 w-3 text-block-lilac" />
          <div className="h-1.5 w-16 rounded bg-block-lilac/20" />
        </div>
        <div className="space-y-1">
          {['Keywords', 'Format', 'Impact'].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <div className="h-1 w-1 rounded-full bg-block-lilac/50" />
              <div className="h-1.5 flex-1 rounded bg-muted/20" />
              <div className="text-[7px] text-block-lilac font-medium">+15%</div>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (type === 'apply') {
    return (
      <div className="rounded-lg border border-border/20 bg-card/50 p-3 space-y-1.5">
        {['Google — Applied', 'Meta — Interview', 'Apple — Pending'].map((item) => (
          <div key={item} className="flex items-center justify-between rounded bg-muted/20 px-2 py-1">
            <div className="text-[7px] font-medium">{item}</div>
            <div className="h-1 w-1 rounded-full bg-block-mint/50" />
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="rounded-lg border border-border/20 bg-card/50 p-3 text-center">
      <div className="text-lg mb-1">🎉</div>
      <div className="text-[8px] font-bold text-block-pink">Offer Received!</div>
      <div className="text-[7px] text-muted-foreground mt-0.5">Senior Engineer @ Google</div>
    </div>
  )
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0L14.59 8.41L23 11L14.59 13.59L12 22L9.41 13.59L1 11L9.41 8.41L12 0Z" />
    </svg>
  )
}

function TimelineStep({ step, index }: { step: typeof steps[0]; index: number }) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  const isLeft = index % 2 === 0

  return (
    <div ref={ref} className="relative grid grid-cols-[1fr_60px_1fr] gap-0 items-center">
      {/* Left content */}
      <div className={`${isLeft ? 'pr-8' : ''}`}>
        {isLeft && (
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-3"
          >
            <div className={`inline-flex items-center gap-2 rounded-full bg-${step.color}/10 px-3 py-1 border border-${step.color}/20`}>
              <step.icon className={`h-3 w-3 text-${step.color}`} />
              <span className={`text-[10px] font-semibold text-${step.color}`}>Step {step.number}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-[family-name:var(--font-display)] leading-tight">{step.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">{step.description}</p>
            <div className="w-full max-w-[240px]">
              <StepMockup type={step.mockupContent} />
            </div>
          </motion.div>
        )}
      </div>

      {/* Center timeline */}
      <div className="flex flex-col items-center relative">
        <motion.div
          className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 border-border/30 bg-background shadow-lg"
          initial={{ scale: 0 }}
          animate={isInView ? { scale: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="text-xs font-black text-muted-foreground/60 font-[family-name:var(--font-display)]">{step.number}</span>
        </motion.div>
        {index < steps.length - 1 && (
          <motion.div
            className="w-[2px] bg-gradient-to-b from-border/40 to-border/10"
            initial={{ height: 0 }}
            animate={isInView ? { height: '100%' } : {}}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </div>

      {/* Right content */}
      <div className={`${!isLeft ? 'pl-8' : ''}`}>
        {!isLeft && (
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-3"
          >
            <div className={`inline-flex items-center gap-2 rounded-full bg-${step.color}/10 px-3 py-1 border border-${step.color}/20`}>
              <step.icon className={`h-3 w-3 text-${step.color}`} />
              <span className={`text-[10px] font-semibold text-${step.color}`}>Step {step.number}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-[family-name:var(--font-display)] leading-tight">{step.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">{step.description}</p>
            <div className="w-full max-w-[240px]">
              <StepMockup type={step.mockupContent} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-muted/5" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-block-mint/3 blur-[150px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="mb-20 sm:mb-28 text-center">
          <CinematicReveal>
            <span className="mb-5 inline-block rounded-full bg-block-mint/10 px-4 py-1.5 text-xs font-semibold text-block-mint border border-block-mint/20">
              How it Works
            </span>
          </CinematicReveal>
          <SplitTextReveal as="h2" className="mb-5 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight" delay={0.1}>
            Four steps to your dream job
          </SplitTextReveal>
          <CinematicReveal delay={0.3}>
            <p className="mx-auto max-w-2xl text-base sm:text-lg text-muted-foreground">
              Our streamlined process takes you from resume creation to job offer in record time.
            </p>
          </CinematicReveal>
        </div>

        {/* Vertical timeline */}
        <div className="relative max-w-4xl mx-auto space-y-16">
          {steps.map((step, i) => (
            <TimelineStep key={step.number} step={step} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
