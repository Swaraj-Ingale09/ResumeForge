'use client'

import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Navigation } from '@/components/landing/navigation'
import { HeroSection } from '@/components/landing/hero'
import { LogoTicker } from '@/components/landing/logo-ticker'
import { FeaturesSection } from '@/components/landing/features'
import { HowItWorksSection } from '@/components/landing/how-it-works'
import { StatsSection } from '@/components/landing/stats'
import { TestimonialsSection } from '@/components/landing/testimonials'
import { CTASection } from '@/components/landing/cta'
import { Footer } from '@/components/landing/footer'
import { GrainOverlay } from '@/components/ui/grain-overlay'
import { ScrollProgress, SectionIndicator } from '@/components/ui/scroll-progress'
import { Sparkles } from 'lucide-react'

const landingSections = ['features', 'how-it-works', 'testimonials']
const sectionLabels = ['Features', 'How it Works', 'Testimonials']

export default function HomePage() {
  const [isLoaded, setIsLoaded] = React.useState(false)

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: 'ResumeForge',
            url: 'http://localhost:3000',
            description: 'AI-powered resume builder, analyzer, and career operating system. Build ATS-optimized resumes, get AI feedback, and land your dream job.',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: '4.9',
              ratingCount: '12000',
            },
          }),
        }}
      />
      <GrainOverlay />
      <ScrollProgress />
      <SectionIndicator sections={landingSections} labels={sectionLabels} />

      {/* Loading screen */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-background"
            exit={{ opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="absolute inset-0 bg-mesh opacity-30" />
            <motion.div
              initial={{ scale: 0.7, opacity: 0, filter: 'blur(12px)' }}
              animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
              exit={{ scale: 1.1, opacity: 0, filter: 'blur(12px)' }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex flex-col items-center gap-4"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="h-14 w-14 rounded-2xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-xl shadow-accent-magenta/25 flex items-center justify-center"
              >
                <Sparkles className="h-7 w-7 text-white" />
              </motion.div>
              <span className="text-xl font-bold tracking-tight text-gradient-animated">
                ResumeForge
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={isLoaded ? { opacity: 1 } : {}}
        transition={{ duration: 0.8, delay: 0.1 }}
      >
        <Navigation />
        <HeroSection />
        <LogoTicker />
        <FeaturesSection />
        <HowItWorksSection />
        <StatsSection />
        <TestimonialsSection />
        <CTASection />
        <Footer />

        {/* Scroll to top */}
        <motion.div
          className="fixed bottom-8 right-8 z-50"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.5, duration: 0.6 }}
        >
          <motion.button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex h-12 w-12 items-center justify-center rounded-full glass-cinematic text-foreground shadow-xl transition-all duration-500 hover:shadow-2xl hover:shadow-accent-magenta/15"
            whileHover={{ scale: 1.1, y: -3 }}
            whileTap={{ scale: 0.95 }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:-translate-y-0.5">
              <path d="m18 15-6-6-6 6" />
            </svg>
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  )
}
