'use client'

import * as React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FadeIn, StaggerContainer, StaggerItem, CinematicReveal } from '@/components/ui/animated'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { Sparkles, Heart } from 'lucide-react'

const footerLinks = {
  Product: [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Templates', href: '/templates' },
    { label: 'Integrations', href: '/integrations' },
  ],
  Resources: [
    { label: 'Blog', href: '/blog' },
    { label: 'Career Guide', href: '/career-guide' },
    { label: 'Resume Examples', href: '/examples' },
    { label: 'Help Center', href: '/help' },
  ],
  Company: [
    { label: 'About', href: '/about' },
    { label: 'Careers', href: '/careers' },
    { label: 'Press', href: '/press' },
    { label: 'Contact', href: '/contact' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Cookie Policy', href: '/cookies' },
    { label: 'GDPR', href: '/gdpr' },
  ],
}

const socialLinks = [
  { label: 'Twitter', href: 'https://twitter.com', initial: 'X' },
  { label: 'GitHub', href: 'https://github.com', initial: 'GH' },
  { label: 'LinkedIn', href: 'https://linkedin.com', initial: 'in' },
  { label: 'Instagram', href: 'https://instagram.com', initial: 'IG' },
]

export function Footer() {
  return (
    <footer className="relative border-t border-border/20 bg-background overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent-magenta/30 to-transparent" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] rounded-full bg-accent-magenta/3 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 py-14 sm:py-18 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <CinematicReveal delay={0}>
              <Link href="/" className="group mb-5 inline-flex items-center gap-2.5">
                <motion.div
                  whileHover={{ rotate: 180, scale: 1.1 }}
                  transition={{ duration: 0.5 }}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-lg shadow-accent-magenta/15"
                >
                  <Sparkles className="h-4.5 w-4.5 text-white" />
                </motion.div>
                <span className="text-lg font-bold tracking-tight font-[family-name:var(--font-display)]">
                  Resume<span className="text-gradient">Forge</span>
                </span>
              </Link>
            </CinematicReveal>
            <CinematicReveal delay={0.05}>
              <p className="mb-6 max-w-xs text-sm text-muted-foreground leading-relaxed">
                AI-powered resume builder helping professionals land their dream jobs.
                Create, optimize, and track your career journey.
              </p>
            </CinematicReveal>
            <CinematicReveal delay={0.1}>
              <div className="flex items-center gap-3">
                {socialLinks.map((social, i) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.05, duration: 0.4 }}
                    whileHover={{ y: -4, scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted/40 text-xs font-bold text-muted-foreground transition-all duration-300 hover:bg-muted/70 hover:text-foreground hover:shadow-lg"
                    aria-label={social.label}
                  >
                    {social.initial}
                  </motion.a>
                ))}
                <ThemeToggle />
              </div>
            </CinematicReveal>
          </div>

          <StaggerContainer className="col-span-4 grid grid-cols-2 gap-8 sm:grid-cols-4" staggerDelay={0.04}>
            {Object.entries(footerLinks).map(([category, links]) => (
              <StaggerItem key={category}>
                <div>
                  <h3 className="mb-5 text-xs font-bold uppercase tracking-wider text-muted-foreground">{category}</h3>
                  <ul className="space-y-3">
                    {links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="group relative text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground"
                        >
                          {link.label}
                          <span className="absolute -bottom-0.5 left-0 h-[1px] w-0 bg-accent-magenta transition-all duration-300 group-hover:w-full" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-border/20 py-7 sm:flex-row">
          <FadeIn>
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} ResumeForge. All rights reserved.
            </p>
          </FadeIn>
          <FadeIn delay={0.05}>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              Made with <Heart className="h-3 w-3 fill-red-500 text-red-500 animate-pulse-soft" /> for job seekers everywhere
            </p>
          </FadeIn>
        </div>
      </div>
    </footer>
  )
}
