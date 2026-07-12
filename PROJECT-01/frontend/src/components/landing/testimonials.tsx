'use client'

import * as React from 'react'
import { motion, useInView, useAnimation } from 'framer-motion'
import { CinematicReveal, SplitTextReveal } from '@/components/ui/animated'
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react'

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Software Engineer at Google',
    content: "ResumeForge completely transformed my job search. The AI analysis helped me optimize my resume for ATS systems, and I landed my dream job at Google within 2 months.",
    rating: 5,
    initials: 'SC',
    gradient: 'from-accent-magenta to-block-lilac',
  },
  {
    name: 'Marcus Johnson',
    role: 'Product Manager at Meta',
    content: "The job tracker feature is incredible. I was able to organize all my applications and follow-ups in one place. The AI cover letter generator saved me hours of work.",
    rating: 5,
    initials: 'MJ',
    gradient: 'from-block-lilac to-electric-blue',
  },
  {
    name: 'Emily Rodriguez',
    role: 'UX Designer at Apple',
    content: "As a designer, I'm very particular about aesthetics. ResumeForge not only looks beautiful but the portfolio feature helped me showcase my work in the most professional way.",
    rating: 5,
    initials: 'ER',
    gradient: 'from-block-mint to-block-lime',
  },
  {
    name: 'David Kim',
    role: 'Data Scientist at Netflix',
    content: "The skill gap analysis was a game-changer. It showed me exactly what skills I needed to develop, and the career roadmap helped me plan my growth path.",
    rating: 5,
    initials: 'DK',
    gradient: 'from-block-coral to-block-pink',
  },
  {
    name: 'Jessica Taylor',
    role: 'Marketing Director at Spotify',
    content: "I've tried every resume builder out there. ResumeForge is hands down the best. The AI suggestions are spot-on, and the templates are stunning.",
    rating: 5,
    initials: 'JT',
    gradient: 'from-block-lime to-block-mint',
  },
  {
    name: 'Alex Patel',
    role: 'Senior Engineer at Amazon',
    content: "The ATS simulator showed me exactly why my resume was being rejected. After optimizing it with ResumeForge, I started getting callbacks immediately.",
    rating: 5,
    initials: 'AP',
    gradient: 'from-accent-magenta to-block-coral',
  },
]

function TestimonialCard({ testimonial }: { testimonial: typeof testimonials[0] }) {
  return (
    <div className="group relative shrink-0 w-[340px] sm:w-[380px] rounded-2xl border border-border/30 bg-card/50 backdrop-blur-sm p-7 transition-all duration-500 hover:border-border/50 hover:bg-card/70 hover:shadow-xl hover:shadow-black/[0.03] dark:hover:shadow-black/[0.15]">
      <Quote className="absolute right-5 top-5 h-7 w-7 text-muted/10 transition-all duration-500 group-hover:text-muted/20 group-hover:scale-110" />

      <div className="mb-4 flex gap-0.5">
        {Array.from({ length: testimonial.rating }).map((_, i) => (
          <Star key={i} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
        ))}
      </div>

      <p className="mb-6 text-sm sm:text-[15px] leading-relaxed text-muted-foreground line-clamp-5">
        &ldquo;{testimonial.content}&rdquo;
      </p>

      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${testimonial.gradient} text-white text-xs font-bold shadow-lg`}>
          {testimonial.initials}
        </div>
        <div>
          <div className="text-sm font-bold">{testimonial.name}</div>
          <div className="text-xs text-muted-foreground">{testimonial.role}</div>
        </div>
      </div>
    </div>
  )
}

export function TestimonialsSection() {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = React.useState(false)
  const [canScrollRight, setCanScrollRight] = React.useState(true)

  const checkScroll = () => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 10)
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10)
  }

  React.useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.addEventListener('scroll', checkScroll, { passive: true })
    checkScroll()
    return () => el.removeEventListener('scroll', checkScroll)
  }, [])

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({ left: direction === 'left' ? -400 : 400, behavior: 'smooth' })
  }

  return (
    <section id="testimonials" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-mesh opacity-15" />
      <div className="absolute top-1/4 left-0 w-[400px] h-[400px] rounded-full bg-accent-magenta/3 blur-[150px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <CinematicReveal>
              <span className="mb-4 inline-block rounded-full bg-block-pink/10 px-4 py-1.5 text-xs font-semibold text-block-pink border border-block-pink/20">
                Testimonials
              </span>
            </CinematicReveal>
            <SplitTextReveal as="h2" className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight" delay={0.1}>
              Loved by thousands
            </SplitTextReveal>
          </div>

          {/* Navigation arrows */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card/50 backdrop-blur transition-all hover:bg-card/80 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card/50 backdrop-blur transition-all hover:bg-card/80 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Carousel */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-none pb-4 -mx-4 px-4 snap-x snap-mandatory"
        >
          {testimonials.map((t) => (
            <div key={t.name} className="snap-start">
              <TestimonialCard testimonial={t} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
