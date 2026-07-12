'use client'

import * as React from 'react'
import { motion } from 'framer-motion'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-muted/20 to-background px-4 overflow-hidden">
      <div className="absolute inset-0 bg-mesh-cinematic opacity-30" />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -left-40 top-1/4 h-80 w-80 rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--block-lilac) / 0.15) 0%, transparent 70%)', filter: 'blur(80px)' }}
          animate={{ x: [0, 30, -20, 0], y: [0, -25, 15, 0], scale: [1, 1.1, 0.95, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -right-40 bottom-1/4 h-96 w-96 rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--accent-magenta) / 0.1) 0%, transparent 70%)', filter: 'blur(90px)' }}
          animate={{ x: [0, -25, 30, 0], y: [0, 30, -20, 0], scale: [1, 0.92, 1.08, 1] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--block-lime) / 0.08) 0%, transparent 70%)', filter: 'blur(70px)' }}
          animate={{ scale: [1, 1.15, 0.9, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
        }}
      />

      <div className="absolute inset-0 pointer-events-none">
        {[15, 72, 45, 88, 33, 61, 27, 80].map((left, i) => (
          <motion.div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-accent-magenta/50"
            style={{ left: `${left}%`, top: `${[22, 55, 38, 71, 18, 63, 44, 85][i]}%` }}
            animate={{ scale: [0, 1, 0], opacity: [0, 0.6, 0] }}
            transition={{ duration: 3, repeat: Infinity, delay: i * 0.4, ease: 'easeInOut' }}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--background)/0.6)_70%,hsl(var(--background))_100%)]" />

      <motion.div
        initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md"
      >
        {children}
      </motion.div>
    </div>
  )
}
