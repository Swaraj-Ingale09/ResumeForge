'use client'

import * as React from 'react'
import { motion, useScroll, useTransform, useSpring, useInView, useMotionValue, useMotionTemplate } from 'framer-motion'

interface TextRevealProps {
  children: string
  className?: string
  delay?: number
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
}

export function TextReveal({ children, className = '', delay = 0, as: Tag = 'h2' }: TextRevealProps) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const words = children.split(' ')

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.25em]">
          <motion.span
            className="inline-block"
            initial={{ y: '110%', rotateX: -80 }}
            animate={isInView ? { y: 0, rotateX: 0 } : { y: '110%', rotateX: -80 }}
            transition={{
              duration: 0.9,
              ease: [0.16, 1, 0.3, 1],
              delay: delay + i * 0.035,
            }}
            style={{ transformOrigin: 'bottom' }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

interface ParallaxSectionProps {
  children: React.ReactNode
  className?: string
  offset?: number
}

export function ParallaxSection({ children, className = '', offset = 50 }: ParallaxSectionProps) {
  const ref = React.useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset])
  const smoothY = useSpring(y, { stiffness: 100, damping: 30 })

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div style={{ y: smoothY }}>{children}</motion.div>
    </div>
  )
}

interface FadeInProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
  duration?: number
}

export function FadeIn({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  duration = 0.7,
}: FadeInProps) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-60px' })

  const directionMap = {
    up: { y: 30, x: 0 },
    down: { y: -30, x: 0 },
    left: { y: 0, x: 30 },
    right: { y: 0, x: -30 },
    none: { y: 0, x: 0 },
  }

  const { x, y } = directionMap[direction]

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, x, y, filter: 'blur(8px)' }}
      animate={isInView ? { opacity: 1, x: 0, y: 0, filter: 'blur(0px)' } : { opacity: 0, x, y, filter: 'blur(8px)' }}
      transition={{ duration, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  )
}

interface StaggerContainerProps {
  children: React.ReactNode
  className?: string
  staggerDelay?: number
}

export function StaggerContainer({ children, className = '', staggerDelay = 0.08 }: StaggerContainerProps) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: staggerDelay } } }}
    >
      {children}
    </motion.div>
  )
}

interface StaggerItemProps {
  children: React.ReactNode
  className?: string
}

export function StaggerItem({ children, className = '' }: StaggerItemProps) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 24, filter: 'blur(4px)' },
        visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
      }}
    >
      {children}
    </motion.div>
  )
}

interface MagneticButtonProps {
  children: React.ReactNode
  className?: string
  strength?: number
}

export function MagneticButton({ children, className = '', strength = 0.3 }: MagneticButtonProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [position, setPosition] = React.useState({ x: 0, y: 0 })

  const handleMouse = (e: React.MouseEvent) => {
    const { clientX, clientY } = e
    const { left, top, width, height } = ref.current!.getBoundingClientRect()
    const centerX = left + width / 2
    const centerY = top + height / 2
    setPosition({ x: (clientX - centerX) * strength, y: (clientY - centerY) * strength })
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseMove={handleMouse}
      onMouseLeave={() => setPosition({ x: 0, y: 0 })}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 150, damping: 15, mass: 0.1 }}
    >
      {children}
    </motion.div>
  )
}

interface GlowCardProps {
  children: React.ReactNode
  className?: string
}

export function GlowCard({ children, className = '' }: GlowCardProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [position, setPosition] = React.useState({ x: 0, y: 0 })
  const [opacity, setOpacity] = React.useState(0)

  return (
    <div
      ref={ref}
      className={`relative group ${className}`}
      onMouseMove={(e) => {
        const { left, top } = ref.current!.getBoundingClientRect()
        setPosition({ x: e.clientX - left, y: e.clientY - top })
      }}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
    >
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, hsl(var(--accent-magenta) / 0.08), transparent 40%)` }}
      />
      {children}
    </div>
  )
}

interface FloatingElementProps {
  children: React.ReactNode
  className?: string
  speed?: number
  range?: number
}

export function FloatingElement({ children, className = '', speed = 2, range = 10 }: FloatingElementProps) {
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -range, 0], x: [0, range * 0.3, 0] }}
      transition={{ duration: speed, ease: 'easeInOut', repeat: Infinity }}
    >
      {children}
    </motion.div>
  )
}

interface CountUpProps {
  end: number
  duration?: number
  className?: string
  prefix?: string
  suffix?: string
}

export function CountUp({ end, duration = 2, className = '', prefix = '', suffix = '' }: CountUpProps) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true })
  const [count, setCount] = React.useState(0)

  React.useEffect(() => {
    if (!isInView) return
    let startTime: number
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * end))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [isInView, end, duration])

  return (
    <span ref={ref} className={className}>
      {prefix}{count}{suffix}
    </span>
  )
}

interface GlassCardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
}

export function GlassCard({ children, className = '', hover = true }: GlassCardProps) {
  return (
    <motion.div
      whileHover={hover ? { y: -4, scale: 1.01 } : undefined}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`glass-cinematic rounded-2xl ${className}`}
    >
      {children}
    </motion.div>
  )
}

interface MagneticCardProps {
  children: React.ReactNode
  className?: string
}

export function MagneticCard({ children, className = '' }: MagneticCardProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [transform, setTransform] = React.useState('')

  return (
    <div
      ref={ref}
      className={`transition-transform duration-500 ease-out ${className}`}
      style={{ transform, transformStyle: 'preserve-3d' }}
      onMouseMove={(e) => {
        if (!ref.current) return
        const { left, top, width, height } = ref.current.getBoundingClientRect()
        const x = (e.clientX - left) / width
        const y = (e.clientY - top) / height
        setTransform(`perspective(800px) rotateX(${(y - 0.5) * -8}deg) rotateY(${(x - 0.5) * 8}deg) scale3d(1.02, 1.02, 1.02)`)
      }}
      onMouseLeave={() => setTransform('perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)')}
    >
      {children}
    </div>
  )
}

interface CinematicRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right'
}

export function CinematicReveal({ children, className = '', delay = 0, direction = 'up' }: CinematicRevealProps) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  const dirMap = { up: { y: 60, rotateX: 10 }, down: { y: -60, rotateX: -10 }, left: { x: 60, rotateY: -10 }, right: { x: -60, rotateY: 10 } }
  const initial = dirMap[direction]

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, ...initial, filter: 'blur(12px)' }}
      animate={isInView ? { opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0, filter: 'blur(0px)' } : { opacity: 0, ...initial, filter: 'blur(12px)' }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay }}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </motion.div>
  )
}

interface AuroraBorderProps {
  children: React.ReactNode
  className?: string
}

export function AuroraBorder({ children, className = '' }: AuroraBorderProps) {
  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 })
  const ref = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={ref}
      className={`relative group ${className}`}
      onMouseMove={(e) => {
        if (!ref.current) return
        const { left, top, width, height } = ref.current.getBoundingClientRect()
        setMousePos({ x: ((e.clientX - left) / width) * 100, y: ((e.clientY - top) / height) * 100 })
      }}
    >
      <div
        className="absolute -inset-[1px] rounded-2xl opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{ background: `radial-gradient(400px circle at ${mousePos.x}% ${mousePos.y}%, hsl(var(--accent-magenta) / 0.4), hsl(var(--block-lilac) / 0.2), transparent 60%)` }}
      />
      <div className="relative rounded-2xl bg-card">{children}</div>
    </div>
  )
}

interface ShimmerLoadingProps {
  className?: string
  count?: number
}

export function ShimmerLoading({ className = '', count = 3 }: ShimmerLoadingProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="relative h-4 overflow-hidden rounded-lg bg-muted/50" style={{ width: `${85 - i * 15}%` }}>
          <div className="absolute inset-0 animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
      ))}
    </div>
  )
}

interface BlurRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

export function BlurReveal({ children, className = '', delay = 0 }: BlurRevealProps) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, filter: 'blur(20px)', scale: 0.95 }}
      animate={isInView ? { opacity: 1, filter: 'blur(0px)', scale: 1 } : { opacity: 0, filter: 'blur(20px)', scale: 0.95 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  )
}

interface SlideCinematicProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'left' | 'right'
}

export function SlideCinematic({ children, className = '', delay = 0, direction = 'left' }: SlideCinematicProps) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-60px' })
  const x = direction === 'left' ? -40 : 40

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, x, skewX: direction === 'left' ? -2 : 2 }}
      animate={isInView ? { opacity: 1, x: 0, skewX: 0 } : { opacity: 0, x, skewX: direction === 'left' ? -2 : 2 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  )
}

interface SparkleEffectProps {
  className?: string
  count?: number
}

function seededRandom(seed: number) {
  let x = Math.sin(seed * 9301 + 49297) * 49297
  return x - Math.floor(x)
}

export function SparkleEffect({ className = '', count = 5 }: SparkleEffectProps) {
  const [positions] = React.useState(() =>
    Array.from({ length: count }, (_, i) => ({
      left: `${(seededRandom(i + 1) * 100).toFixed(4)}%`,
      top: `${(seededRandom(i + 100) * 100).toFixed(4)}%`,
    }))
  )

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {positions.map((pos, i) => (
        <motion.div
          key={i}
          className="absolute h-1 w-1 rounded-full bg-accent-magenta"
          style={{ left: pos.left, top: pos.top }}
          animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.4, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

interface SplitTextRevealProps {
  children: string
  className?: string
  delay?: number
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
}

export function SplitTextReveal({ children, className = '', delay = 0, as: Tag = 'h2' }: SplitTextRevealProps) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  const words = children.split(' ')

  return (
    <Tag ref={ref} className={className} style={{ perspective: '600px' }}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.3em]">
          <motion.span
            className="inline-block"
            initial={{ y: '120%', rotateX: -60, opacity: 0 }}
            animate={isInView ? { y: 0, rotateX: 0, opacity: 1 } : { y: '120%', rotateX: -60, opacity: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: delay + i * 0.04 }}
            style={{ transformOrigin: 'bottom center' }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

interface TypewriterTextProps {
  texts: string[]
  className?: string
  typingSpeed?: number
  deletingSpeed?: number
  pauseDuration?: number
}

export function TypewriterText({ texts, className = '', typingSpeed = 80, deletingSpeed = 40, pauseDuration = 2000 }: TypewriterTextProps) {
  const [displayText, setDisplayText] = React.useState('')
  const [textIndex, setTextIndex] = React.useState(0)
  const [isDeleting, setIsDeleting] = React.useState(false)

  React.useEffect(() => {
    const currentText = texts[textIndex]
    let timeout: NodeJS.Timeout

    if (!isDeleting && displayText === currentText) {
      timeout = setTimeout(() => setIsDeleting(true), pauseDuration)
    } else if (isDeleting && displayText === '') {
      setIsDeleting(false)
      setTextIndex((prev) => (prev + 1) % texts.length)
    } else {
      const delta = isDeleting ? deletingSpeed : typingSpeed
      timeout = setTimeout(() => {
        setDisplayText(isDeleting ? currentText.substring(0, displayText.length - 1) : currentText.substring(0, displayText.length + 1))
      }, delta)
    }

    return () => clearTimeout(timeout)
  }, [displayText, isDeleting, textIndex, texts, typingSpeed, deletingSpeed, pauseDuration])

  return (
    <span className={className}>
      {displayText}
      <motion.span
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
        className="inline-block w-[2px] h-[1em] bg-accent-magenta ml-0.5 align-middle"
      />
    </span>
  )
}

interface CountUpOdometerProps {
  end: number
  duration?: number
  className?: string
  prefix?: string
  suffix?: string
}

export function CountUpOdometer({ end, duration = 2, className = '', prefix = '', suffix = '' }: CountUpOdometerProps) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true })
  const [count, setCount] = React.useState(0)

  React.useEffect(() => {
    if (!isInView) return
    let startTime: number
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1)
      const eased = 1 - Math.pow(1 - progress, 4)
      setCount(Math.floor(eased * end))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [isInView, end, duration])

  const digits = String(count).split('')

  return (
    <span ref={ref} className={`inline-flex items-center ${className}`}>
      {prefix}
      {digits.map((digit, i) => (
        <motion.span
          key={`${i}-${digit}`}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-block tabular-nums"
        >
          {digit}
        </motion.span>
      ))}
      {suffix}
    </span>
  )
}

interface InfiniteMarqueeProps {
  children: React.ReactNode
  className?: string
  speed?: number
  direction?: 'left' | 'right'
  pauseOnHover?: boolean
}

export function InfiniteMarquee({ children, className = '', speed = 30, direction = 'left', pauseOnHover = true }: InfiniteMarqueeProps) {
  const [isPaused, setIsPaused] = React.useState(false)

  return (
    <div
      className={`overflow-hidden ${className}`}
      onMouseEnter={pauseOnHover ? () => setIsPaused(true) : undefined}
      onMouseLeave={pauseOnHover ? () => setIsPaused(false) : undefined}
    >
      <motion.div
        className="flex gap-6 w-max"
        animate={{ x: isPaused ? undefined : (direction === 'left' ? [0, -1000] : [-1000, 0]) }}
        transition={{ x: { duration: speed, repeat: Infinity, ease: 'linear' } }}
      >
        {children}
        {children}
      </motion.div>
    </div>
  )
}

interface OrbitalElementProps {
  children: React.ReactNode
  className?: string
  radius?: number
  duration?: number
}

export function OrbitalElement({ children, className = '', radius = 100, duration = 20 }: OrbitalElementProps) {
  return (
    <motion.div
      className={`absolute ${className}`}
      style={{ '--orbit-radius': `${radius}px` } as React.CSSProperties}
      animate={{ rotate: 360 }}
      transition={{ duration, repeat: Infinity, ease: 'linear' }}
    >
      <motion.div
        style={{ '--orbit-radius': `${radius}px` } as React.CSSProperties}
        animate={{ rotate: -360 }}
        transition={{ duration, repeat: Infinity, ease: 'linear' }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

interface RippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  className?: string
}

export function RippleButton({ children, className = '', ...props }: RippleButtonProps) {
  const [ripples, setRipples] = React.useState<Array<{ x: number; y: number; id: number }>>([])

  const addRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = Date.now()
    setRipples((prev) => [...prev, { x, y, id }])
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 600)
  }

  return (
    <button
      className={`relative overflow-hidden ${className}`}
      onClick={(e) => { addRipple(e); props.onClick?.(e) }}
      {...props}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-white/20 animate-[ripple-click_0.6s_ease-out] pointer-events-none"
          style={{ left: ripple.x - 10, top: ripple.y - 10, width: 20, height: 20 }}
        />
      ))}
      {children}
    </button>
  )
}

interface MorphingGradientProps {
  className?: string
  colors?: string[]
}

export function MorphingGradient({ className = '', colors = ['hsl(var(--accent-magenta) / 0.15)', 'hsl(var(--block-lilac) / 0.15)', 'hsl(var(--block-lime) / 0.1)'] }: MorphingGradientProps) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {colors.map((color, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
            filter: 'blur(80px)',
            width: `${300 + i * 100}px`,
            height: `${300 + i * 100}px`,
            left: `${20 + i * 25}%`,
            top: `${20 + i * 20}%`,
          }}
          animate={{
            x: [0, 50 * (i % 2 === 0 ? 1 : -1), -30 * (i % 2 === 0 ? 1 : -1), 0],
            y: [0, -40 * (i % 2 === 0 ? 1 : -1), 30 * (i % 2 === 0 ? 1 : -1), 0],
            scale: [1, 1.1, 0.95, 1],
          }}
          transition={{ duration: 15 + i * 5, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}
