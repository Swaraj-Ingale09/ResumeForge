'use client'

import * as React from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { Menu, X, Sparkles, ArrowRight } from 'lucide-react'

const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it Works' },
  { href: '#testimonials', label: 'Testimonials' },
]

export function Navigation() {
  const [isScrolled, setIsScrolled] = React.useState(false)
  const [isMobileOpen, setIsMobileOpen] = React.useState(false)
  const [activeSection, setActiveSection] = React.useState('')

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
      const sections = navLinks.map(l => l.href.slice(1))
      for (const id of sections.reverse()) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 120) {
          setActiveSection(id)
          break
        }
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  React.useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isMobileOpen])

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
          isScrolled
            ? 'glass-premium shadow-lg shadow-black/[0.03] dark:shadow-black/[0.15] py-3'
            : 'bg-transparent py-4'
        }`}
      >
        {isScrolled && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-[1px]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--accent-magenta) / 0.3), hsl(var(--block-lilac) / 0.3), transparent)' }}
          />
        )}

        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group relative z-10 flex items-center gap-2.5">
            <motion.div
              whileHover={{ rotate: 180, scale: 1.15 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-lg shadow-accent-magenta/25"
            >
              <Sparkles className="h-4.5 w-4.5 text-white" />
              <motion.div
                className="absolute inset-0 rounded-xl bg-gradient-to-br from-accent-magenta to-block-lilac"
                animate={{ opacity: [0, 0.4, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                style={{ filter: 'blur(8px)' }}
              />
            </motion.div>
            <span className="text-lg font-bold tracking-tight font-[family-name:var(--font-display)]">
              Resume<span className="text-gradient">Forge</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.slice(1)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group relative px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground rounded-xl"
                >
                  <motion.span whileHover={{ y: -1 }} transition={{ duration: 0.2 }} className="relative z-10">
                    {link.label}
                  </motion.span>
                  <motion.div
                    className="absolute inset-0 rounded-xl bg-muted/40"
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0, scale: isActive ? 1 : 0.8 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <motion.div
                    className="absolute bottom-0 left-1/2 h-[2px] rounded-full bg-accent-magenta"
                    initial={false}
                    animate={{ width: isActive ? '60%' : '0%', x: '-50%' }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  />
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground font-medium rounded-xl">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="group gap-1.5 bg-foreground text-background hover:bg-foreground/90 shadow-sm hover:shadow-md transition-all duration-300 font-semibold rounded-xl">
                  Get Started
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </div>
            <button
              onClick={() => setIsMobileOpen(true)}
              className="flex md:hidden h-9 w-9 items-center justify-center rounded-full hover:bg-muted transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-xl md:hidden"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-y-0 right-0 w-full max-w-sm glass-premium p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-10">
                <Link href="/" className="text-lg font-bold font-[family-name:var(--font-display)]" onClick={() => setIsMobileOpen(false)}>
                  Resume<span className="text-gradient">Forge</span>
                </Link>
                <motion.button
                  onClick={() => setIsMobileOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted transition-colors"
                  whileHover={{ rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </motion.button>
              </div>

              <nav className="flex flex-col gap-1">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 30, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                    transition={{ delay: 0.1 + i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileOpen(false)}
                      className="flex items-center rounded-xl px-4 py-3.5 text-lg font-medium transition-all duration-300 hover:bg-muted/50 group"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="ml-auto h-4 w-4 opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0" />
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="mt-8 flex flex-col gap-3">
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}>
                  <Link href="/login" onClick={() => setIsMobileOpen(false)}>
                    <Button variant="outline" className="w-full h-12 font-semibold border-border/50 rounded-xl">Sign in</Button>
                  </Link>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.5 }}>
                  <Link href="/register" onClick={() => setIsMobileOpen(false)}>
                    <Button className="w-full h-12 bg-foreground text-background hover:bg-foreground/90 font-semibold rounded-xl">Get Started</Button>
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
