'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface AnimatedBorderProps {
  children: React.ReactNode
  className?: string
  borderWidth?: number
  duration?: number
  borderRadius?: string
}

export function AnimatedBorder({
  children,
  className,
  borderWidth = 2,
  duration = 4,
  borderRadius = '1rem',
}: AnimatedBorderProps) {
  return (
    <div
      className={cn('relative', className)}
      style={{ borderRadius }}
    >
      <div
        className="absolute inset-0 z-0"
        style={{ borderRadius, padding: borderWidth }}
      >
        <div
          className="absolute inset-0 animate-gradient"
          style={{
            borderRadius,
            background: `conic-gradient(from 0deg, hsl(var(--accent-magenta)), hsl(var(--block-lilac)), hsl(var(--block-lime)), hsl(var(--block-mint)), hsl(var(--block-pink)), hsl(var(--accent-magenta)))`,
            backgroundSize: '300% 300%',
            animation: `gradient-spin ${duration}s linear infinite`,
          }}
        />
      </div>
      <div
        className="relative z-10"
        style={{
          borderRadius: `calc(${borderRadius} - ${borderWidth}px)`,
          margin: borderWidth,
        }}
      >
        {children}
      </div>
      <style jsx>{`
        @keyframes gradient-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

interface GlowBorderProps {
  children: React.ReactNode
  className?: string
  color?: string
}

export function GlowBorder({ children, className, color = 'var(--accent-magenta)' }: GlowBorderProps) {
  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 })
  const ref = React.useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
  }

  return (
    <div
      ref={ref}
      className={cn('relative group', className)}
      onMouseMove={handleMouseMove}
    >
      <div
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(400px circle at ${mousePos.x}px ${mousePos.y}px, ${color}33, transparent 60%)`,
        }}
      />
      <div className="relative rounded-[inherit] bg-background">
        {children}
      </div>
    </div>
  )
}
