'use client'

import * as React from 'react'
import Link from 'next/link'
import { motion, useScroll, useTransform, useInView } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { CinematicReveal, SplitTextReveal, SparkleEffect } from '@/components/ui/animated'
import { ArrowRight, Play, Sparkles, Rocket, Check } from 'lucide-react'

function ATSScoreRing() {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true })
  const score = 95
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div ref={ref} className="relative flex items-center gap-4">
      <div className="relative h-[130px] w-[130px]">
        <svg width="130" height="130" className="-rotate-90">
          <circle cx="65" cy="65" r={radius} fill="none" stroke="hsl(var(--border) / 0.3)" strokeWidth="6" />
          <motion.circle
            cx="65" cy="65" r={radius} fill="none"
            stroke="url(#scoreGradient)" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={isInView ? { strokeDashoffset: offset } : { strokeDashoffset: circumference }}
            transition={{ duration: 2, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
          <defs>
            <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(var(--accent-magenta))" />
              <stop offset="50%" stopColor="hsl(var(--block-lilac))" />
              <stop offset="100%" stopColor="hsl(var(--block-lime))" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-3xl font-black font-[family-name:var(--font-display)]"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 1.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            {score}
          </motion.span>
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">ATS Score</span>
        </div>
      </div>
      <div className="space-y-2">
        {['Keyword Optimization', 'Format Compliance', 'Content Quality'].map((label, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, x: -10 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 1.5 + i * 0.15, duration: 0.4 }}
            className="flex items-center gap-2 text-xs"
          >
            <div className="flex h-4 w-4 items-center justify-center rounded-full bg-block-lime/20">
              <Check className="h-2.5 w-2.5 text-block-lime" />
            </div>
            <span className="text-muted-foreground">{label}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function ResumeMockup() {
  return (
    <div className="relative" style={{ perspective: '1200px' }}>
      <motion.div
        initial={{ opacity: 0, y: 60, rotateY: -15, rotateX: 10, scale: 0.85 }}
        animate={{ opacity: 1, y: 0, rotateY: -5, rotateX: 3, scale: 1 }}
        transition={{ delay: 0.6, duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <motion.div
          animate={{ y: [0, -10, 0], rotateY: [-5, -3, -5], rotateX: [3, 1, 3] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="relative w-[320px] sm:w-[380px] rounded-2xl border border-border/30 bg-card/80 backdrop-blur-xl overflow-hidden"
          style={{
            boxShadow: '0 0 40px hsl(var(--accent-magenta) / 0.08), 0 25px 80px -15px hsl(0 0% 0% / 0.15), 0 0 100px hsl(var(--block-lilac) / 0.05)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Resume Header */}
          <div className="relative bg-gradient-to-r from-accent-magenta/8 via-block-lilac/8 to-block-lime/8 px-6 py-5 border-b border-border/20">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-lg font-bold font-[family-name:var(--font-display)]">Alex Johnson</div>
                <div className="text-xs text-muted-foreground mt-0.5">Senior Software Engineer</div>
                <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                  <span>alex@email.com</span>
                  <span className="h-0.5 w-0.5 rounded-full bg-muted-foreground/40" />
                  <span>San Francisco, CA</span>
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-magenta to-block-lilac text-white text-xs font-bold">
                AJ
              </div>
            </div>
          </div>

          {/* Resume Body */}
          <div className="px-6 py-4 space-y-4">
            {/* Experience */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-accent-magenta mb-2">Experience</div>
              <div className="space-y-2.5">
                {[
                  { role: 'Senior Engineer', company: 'Google', period: '2022 — Present', bullets: ['Led microservices migration', 'Reduced latency by 40%'] },
                  { role: 'Software Engineer', company: 'Meta', period: '2019 — 2022', bullets: ['Built real-time data pipeline', 'Mentored 5 junior devs'] },
                ].map((job) => (
                  <div key={job.role} className="relative pl-3 border-l-2 border-block-lilac/30">
                    <div className="flex items-baseline justify-between">
                      <div className="text-xs font-semibold">{job.role}</div>
                      <div className="text-[9px] text-muted-foreground">{job.period}</div>
                    </div>
                    <div className="text-[10px] text-block-lilac font-medium">{job.company}</div>
                    {job.bullets.map((b) => (
                      <div key={b} className="text-[9px] text-muted-foreground mt-0.5 flex items-start gap-1">
                        <span className="mt-0.5 h-0.5 w-0.5 rounded-full bg-muted-foreground/50 shrink-0" />
                        {b}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-accent-magenta mb-2">Skills</div>
              <div className="flex flex-wrap gap-1.5">
                {['React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'Docker', 'GraphQL'].map((skill) => (
                  <span key={skill} className="rounded-md bg-muted/50 px-2 py-0.5 text-[9px] font-medium text-muted-foreground">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Education */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-accent-magenta mb-1.5">Education</div>
              <div className="text-xs font-semibold">B.S. Computer Science</div>
              <div className="text-[10px] text-muted-foreground">Stanford University — 2019</div>
            </div>
          </div>

          {/* Glow overlay */}
          <div className="absolute inset-0 pointer-events-none rounded-2xl" style={{
            background: 'linear-gradient(135deg, hsl(var(--accent-magenta) / 0.03) 0%, transparent 50%, hsl(var(--block-lilac) / 0.03) 100%)',
          }} />
        </motion.div>

        {/* Floating orbit cards */}
        {[
          { label: 'React', color: 'block-lilac', angle: 0, delay: 0 },
          { label: 'TypeScript', color: 'electric-blue', angle: 120, delay: 0.5 },
          { label: 'Node.js', color: 'block-lime', angle: 240, delay: 1 },
        ].map((card) => (
          <motion.div
            key={card.label}
            className="absolute -right-4 top-1/2 -translate-y-1/2"
            style={{
              animation: `orbit-path 12s linear ${card.delay}s infinite`,
              transformOrigin: '-140px 0',
            }}
          >
            <div className={`glass-cinematic rounded-lg px-3 py-1.5 text-[10px] font-semibold shadow-lg border border-border/20`}
              style={{ boxShadow: `0 0 20px hsl(var(--${card.color}) / 0.15)` }}
            >
              {card.label}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

export function HeroSection() {
  const ref = React.useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 150])
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])

  return (
    <section ref={ref} className="relative min-h-screen flex items-center overflow-hidden pt-20">
      {/* Background layers */}
      <div className="absolute inset-0 bg-mesh-cinematic opacity-40" />
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--accent-magenta) / 0.15) 0%, transparent 70%)', filter: 'blur(80px)' }}
          animate={{ x: [0, 50, -30, 0], y: [0, -40, 30, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-24 -right-24 h-[600px] w-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--block-lilac) / 0.12) 0%, transparent 70%)', filter: 'blur(100px)' }}
          animate={{ x: [0, -40, 30, 0], y: [0, 50, -20, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
      <div className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
          backgroundSize: '100px 100px',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--background)/0.6)_60%,hsl(var(--background))_100%)]" />
      <SparkleEffect count={10} className="opacity-30" />

      {/* Content */}
      <motion.div style={{ y, opacity }} className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
          {/* Left: Text */}
          <div className="max-w-xl">
            <CinematicReveal delay={0.1}>
              <motion.div
                whileHover={{ scale: 1.03 }}
                className="relative mb-8 inline-flex items-center gap-2.5 rounded-full glass-cinematic px-4 py-2 text-sm cursor-pointer overflow-hidden"
              >
                <span className="absolute inset-0 rounded-full animate-[neon-pulse_3s_ease-in-out_infinite]" />
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                </span>
                <span className="relative text-muted-foreground font-medium text-xs">Now in public beta</span>
                <Sparkles className="relative h-3 w-3 text-accent-magenta" />
              </motion.div>
            </CinematicReveal>

            <div className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]">
              <SplitTextReveal as="span" className="mb-1 block" delay={0.3}>
                Build your
              </SplitTextReveal>
              <SplitTextReveal as="span" className="text-gradient-animated relative inline-block" delay={0.5}>
                perfect resume
              </SplitTextReveal>
            </div>

            <CinematicReveal delay={0.9}>
              <p className="mb-10 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md">
                AI-powered resume builder, analyzer, and job tracker. Create professional resumes that beat ATS systems and get you noticed.
              </p>
            </CinematicReveal>

            <CinematicReveal delay={1.1}>
              <div className="flex flex-col sm:flex-row items-start gap-4 mb-12">
                <Link href="/register">
                  <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}>
                    <Button size="lg" className="group relative gap-2 px-8 py-6 text-sm bg-foreground text-background hover:bg-foreground/90 shadow-xl shadow-foreground/15 hover:shadow-2xl transition-all duration-500 overflow-hidden rounded-xl">
                      <span className="absolute inset-0 bg-gradient-to-r from-accent-magenta/0 via-white/10 to-accent-magenta/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                      <Rocket className="h-4 w-4 relative" />
                      <span className="relative font-semibold">Start for free</span>
                      <ArrowRight className="h-4 w-4 relative transition-transform group-hover:translate-x-0.5" />
                    </Button>
                  </motion.div>
                </Link>
                <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Button variant="outline" size="lg" className="group gap-2 px-8 py-6 text-sm hover:bg-muted/30 transition-all duration-500 border-border/50 rounded-xl">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground/5 group-hover:bg-foreground/10 transition-colors">
                      <Play className="h-3 w-3 fill-current" />
                    </div>
                    <span className="font-semibold">Watch demo</span>
                  </Button>
                </motion.div>
              </div>
            </CinematicReveal>

            <CinematicReveal delay={1.4}>
              <ATSScoreRing />
            </CinematicReveal>
          </div>

          {/* Right: Resume Mockup */}
          <div className="hidden lg:flex justify-center">
            <ResumeMockup />
          </div>
        </div>
      </motion.div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 0.8 }}
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center gap-2"
        >
          <span className="text-[10px] text-muted-foreground/50 font-medium tracking-widest uppercase">Scroll</span>
          <div className="h-5 w-3.5 rounded-full border-2 border-muted-foreground/20 flex justify-center pt-1">
            <motion.div
              animate={{ y: [0, 6, 0], opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="h-1 w-1 rounded-full bg-accent-magenta"
            />
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}
