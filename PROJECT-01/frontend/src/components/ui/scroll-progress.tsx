'use client'

import * as React from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'

export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2px] z-[9999] origin-left"
      style={{
        scaleX,
        background: 'linear-gradient(90deg, hsl(var(--accent-magenta)), hsl(var(--block-lilac)), hsl(var(--block-lime)))',
      }}
    />
  )
}

interface SectionIndicatorProps {
  sections: string[]
  labels: string[]
}

export function SectionIndicator({ sections, labels }: SectionIndicatorProps) {
  const [activeSection, setActiveSection] = React.useState(0)

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = sections.indexOf(entry.target.id)
            if (index !== -1) setActiveSection(index)
          }
        })
      },
      { threshold: 0.3 }
    )

    sections.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [sections])

  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 z-50 hidden lg:flex flex-col gap-3">
      {sections.map((id, i) => (
        <a
          key={id}
          href={`#${id}`}
          className="group relative flex items-center justify-end gap-3"
        >
          <span className={`text-xs font-medium transition-all duration-300 ${
            activeSection === i ? 'opacity-100 translate-x-0 text-foreground' : 'opacity-0 translate-x-2 text-muted-foreground group-hover:opacity-70 group-hover:translate-x-0'
          }`}>
            {labels[i]}
          </span>
          <div className="relative">
            <div className={`h-2 w-2 rounded-full transition-all duration-300 ${
              activeSection === i ? 'bg-accent-magenta scale-125' : 'bg-muted-foreground/30 group-hover:bg-muted-foreground/50'
            }`} />
            {activeSection === i && (
              <motion.div
                layoutId="section-dot"
                className="absolute inset-0 h-2 w-2 rounded-full bg-accent-magenta/30"
                transition={{ duration: 0.3 }}
                style={{ scale: 2 }}
              />
            )}
          </div>
        </a>
      ))}
    </div>
  )
}
