'use client'

import * as React from 'react'
import { motion, useInView } from 'framer-motion'
import { CinematicReveal, CountUpOdometer } from '@/components/ui/animated'
import { Users, FileText, Briefcase, Star, TrendingUp, Globe, Award, Zap } from 'lucide-react'

const stats = [
  {
    icon: Users,
    value: 50000,
    suffix: '+',
    label: 'Active Users',
    description: 'Professionals trust ResumeForge',
    color: 'block-lilac',
    visual: 'globe',
  },
  {
    icon: FileText,
    value: 150000,
    suffix: '+',
    label: 'Resumes Created',
    description: 'Professional resumes built',
    color: 'block-lime',
    visual: 'documents',
  },
  {
    icon: Briefcase,
    value: 12000,
    suffix: '+',
    label: 'Jobs Landed',
    description: 'Dream jobs secured',
    color: 'block-mint',
    visual: 'path',
  },
  {
    icon: Star,
    value: 4.9,
    suffix: '/5',
    label: 'User Rating',
    description: 'Average satisfaction score',
    color: 'block-pink',
    visual: 'stars',
  },
]

function GlobeVisual() {
  return (
    <div className="relative h-16 w-16">
      <motion.div
        className="absolute inset-0 rounded-full border border-block-lilac/20"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      >
        <div className="absolute -top-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-block-lilac/60" />
        <div className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-block-lilac/40" />
      </motion.div>
      <motion.div
        className="absolute inset-1 rounded-full border border-block-lilac/15"
        animate={{ rotate: -360 }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      >
        <div className="absolute top-1/2 -right-0.5 h-1 w-1 -translate-y-1/2 rounded-full bg-block-lilac/50" />
      </motion.div>
      <div className="absolute inset-0 flex items-center justify-center">
        <Globe className="h-5 w-5 text-block-lilac/70" />
      </div>
    </div>
  )
}

function DocumentsVisual() {
  return (
    <div className="relative h-16 w-16">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-md border border-block-lime/25 bg-block-lime/5"
          style={{
            width: 28 - i * 4,
            height: 36 - i * 4,
            left: 8 + i * 6,
            top: 8 + i * 4,
          }}
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 2, delay: i * 0.3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="mt-2 mx-1.5 space-y-0.5">
            <div className="h-0.5 w-full rounded bg-block-lime/20" />
            <div className="h-0.5 w-2/3 rounded bg-block-lime/15" />
          </div>
        </motion.div>
      ))}
    </div>
  )
}

function PathVisual() {
  return (
    <div className="relative h-16 w-16">
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <motion.path
          d="M12 52 Q32 40 32 28 Q32 16 52 12"
          fill="none"
          stroke="hsl(var(--block-mint))"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="80"
          initial={{ strokeDashoffset: 80 }}
          whileInView={{ strokeDashoffset: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.circle
          cx="52" cy="12" r="4"
          fill="hsl(var(--block-mint))"
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.8, duration: 0.4 }}
        />
        <motion.circle
          cx="12" cy="52" r="3"
          fill="hsl(var(--block-mint) / 0.3)"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        />
      </svg>
    </div>
  )
}

function StarsVisual() {
  return (
    <div className="relative h-16 w-16 flex items-center justify-center">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{
            left: `${50 + 22 * Math.cos((i * 72 - 90) * Math.PI / 180)}%`,
            top: `${50 + 22 * Math.sin((i * 72 - 90) * Math.PI / 180)}%`,
            transform: 'translate(-50%, -50%)',
          }}
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 + i * 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
        </motion.div>
      ))}
      <div className="text-xs font-bold text-block-pink">4.9</div>
    </div>
  )
}

const visuals: Record<string, React.ReactNode> = {
  globe: <GlobeVisual />,
  documents: <DocumentsVisual />,
  path: <PathVisual />,
  stars: <StarsVisual />,
}

function StatCard({ stat, index }: { stat: typeof stats[0]; index: number }) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="group relative text-center"
    >
      <div className="relative inline-flex mb-4">
        {visuals[stat.visual]}
      </div>

      <div className="text-3xl sm:text-4xl font-black tracking-tight font-[family-name:var(--font-display)] mb-1">
        <CountUpOdometer end={stat.value} duration={2.5} suffix={stat.suffix} />
      </div>

      <div className="text-sm font-semibold mb-0.5">{stat.label}</div>
      <div className="text-xs text-muted-foreground">{stat.description}</div>
    </motion.div>
  )
}

export function StatsSection() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-mesh opacity-15" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CinematicReveal>
          <div className="mb-16 text-center">
            <span className="mb-4 inline-block rounded-full bg-block-mint/10 px-4 py-1.5 text-xs font-semibold text-block-mint border border-block-mint/20">
              Trusted by Thousands
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight font-[family-name:var(--font-display)]">
              Numbers speak for themselves
            </h2>
          </div>
        </CinematicReveal>

        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
