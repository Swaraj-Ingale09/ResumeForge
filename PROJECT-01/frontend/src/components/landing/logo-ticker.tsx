'use client'

import { motion } from 'framer-motion'

const companies = [
  { name: 'Google', weight: 'font-bold' },
  { name: 'Meta', weight: 'font-bold' },
  { name: 'Apple', weight: 'font-semibold' },
  { name: 'Amazon', weight: 'font-bold' },
  { name: 'Netflix', weight: 'font-bold' },
  { name: 'Spotify', weight: 'font-semibold' },
  { name: 'Microsoft', weight: 'font-semibold' },
  { name: 'Airbnb', weight: 'font-semibold' },
  { name: 'Stripe', weight: 'font-bold' },
  { name: 'Shopify', weight: 'font-bold' },
]

export function LogoTicker() {
  const doubled = [...companies, ...companies]

  return (
    <section className="relative py-12 sm:py-16 overflow-hidden border-y border-border/10">
      <div className="absolute inset-0 bg-muted/5" />

      <div className="relative">
        <div className="mb-6 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
            Our users work at
          </span>
        </div>

        <div className="relative overflow-hidden">
          {/* Gradient masks on edges */}
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

          <div
            className="flex items-center gap-12 whitespace-nowrap"
            style={{ animation: 'logo-scroll 30s linear infinite' }}
          >
            {doubled.map((company, i) => (
              <div
                key={`${company.name}-${i}`}
                className="flex items-center gap-2 shrink-0"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted/40 text-[10px] font-bold text-muted-foreground/70">
                  {company.name[0]}
                </div>
                <span className={`text-sm ${company.weight} text-muted-foreground/50 transition-colors duration-300 hover:text-foreground/70`}>
                  {company.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
