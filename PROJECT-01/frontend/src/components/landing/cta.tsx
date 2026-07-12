'use client'

import * as React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { CinematicReveal, SparkleEffect } from '@/components/ui/animated'
import { ArrowRight, Sparkles, Rocket, Check, Star, Zap, Shield } from 'lucide-react'

function FloatingResume() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Orbiting resume cards */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      >
        <div className="relative h-[300px] w-[300px]">
          {[0, 120, 240].map((angle) => (
            <motion.div
              key={angle}
              className="absolute"
              style={{
                left: `${50 + 42 * Math.cos((angle - 90) * Math.PI / 180)}%`,
                top: `${50 + 42 * Math.sin((angle - 90) * Math.PI / 180)}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div className="glass-cinematic rounded-lg px-3 py-2 text-[9px] font-medium border border-border/20 shadow-lg whitespace-nowrap"
                style={{ boxShadow: '0 0 20px hsl(var(--accent-magenta) / 0.1)' }}
              >
                <div className="h-1 w-12 rounded bg-accent-magenta/20 mb-1" />
                <div className="h-1 w-8 rounded bg-muted/20" />
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Gradient orbs */}
      <motion.div
        className="absolute -left-20 top-1/4 h-60 w-60 rounded-full"
        style={{ background: 'radial-gradient(circle, hsl(var(--accent-magenta) / 0.15) 0%, transparent 70%)', filter: 'blur(60px)' }}
        animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -right-20 bottom-1/4 h-72 w-72 rounded-full"
        style={{ background: 'radial-gradient(circle, hsl(var(--block-lilac) / 0.12) 0%, transparent 70%)', filter: 'blur(70px)' }}
        animate={{ x: [0, -25, 0], y: [0, 30, 0], scale: [1, 0.9, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}

export function CTASection() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      {/* Full gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-block-navy via-background to-background dark:from-background dark:via-card dark:to-background" />
      <div className="absolute inset-0 bg-mesh opacity-10" />

      <FloatingResume />
      <SparkleEffect count={8} className="opacity-20" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CinematicReveal>
          <div className="relative overflow-hidden rounded-3xl border border-border/20 glass-premium p-10 sm:p-14 lg:p-20">
            {/* Inner glow orbs */}
            <motion.div
              className="absolute -right-16 -top-16 h-64 w-64 rounded-full blur-[80px]"
              style={{ background: 'linear-gradient(135deg, hsl(var(--accent-magenta) / 0.15), hsl(var(--block-lilac) / 0.15))' }}
              animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full blur-[80px]"
              style={{ background: 'linear-gradient(135deg, hsl(var(--block-lime) / 0.15), hsl(var(--block-mint) / 0.15))' }}
              animate={{ scale: [1, 0.9, 1.1, 1], opacity: [0.5, 0.7, 0.5] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            />

            <div className="relative text-center max-w-2xl mx-auto">
              <CinematicReveal delay={0.05}>
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-xl shadow-accent-magenta/25"
                >
                  <Sparkles className="h-8 w-8 text-white" />
                </motion.div>
              </CinematicReveal>

              <CinematicReveal delay={0.1}>
                <h2 className="mb-5 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight font-[family-name:var(--font-display)]">
                  Ready to get started?
                </h2>
              </CinematicReveal>

              <CinematicReveal delay={0.15}>
                <p className="mb-10 text-base sm:text-lg text-muted-foreground leading-relaxed">
                  Join thousands of job seekers who landed their dream jobs with ResumeForge.
                  Start building your professional resume today.
                </p>
              </CinematicReveal>

              <CinematicReveal delay={0.2}>
                <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                  <Link href="/register">
                    <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}>
                      <Button size="lg" className="group relative gap-2.5 px-10 py-7 text-base bg-foreground text-background hover:bg-foreground/90 shadow-xl shadow-foreground/15 hover:shadow-2xl transition-all duration-500 overflow-hidden rounded-xl">
                        <span className="absolute inset-0 bg-gradient-to-r from-accent-magenta/0 via-white/10 to-accent-magenta/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                        <Rocket className="h-4 w-4 relative" />
                        <span className="relative font-semibold">Create your resume</span>
                        <motion.span className="relative" animate={{ x: [0, 3, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                          <ArrowRight className="h-4 w-4" />
                        </motion.span>
                      </Button>
                    </motion.div>
                  </Link>
                  <Link href="/login">
                    <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}>
                      <Button variant="outline" size="lg" className="px-10 py-7 text-base hover:bg-muted/30 transition-all duration-500 border-border/50 font-semibold rounded-xl">
                        Sign in
                      </Button>
                    </motion.div>
                  </Link>
                </div>
              </CinematicReveal>

              <CinematicReveal delay={0.25}>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
                  {['No credit card required', 'Free forever for basics', 'Cancel anytime'].map((item) => (
                    <div key={item} className="flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-block-lime" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </CinematicReveal>
            </div>
          </div>
        </CinematicReveal>
      </div>
    </section>
  )
}
