'use client'

import * as React from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

interface TrailDot {
  x: number
  y: number
  id: number
  opacity: number
}

export function CustomCursor() {
  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)
  const trailX = useMotionValue(-100)
  const trailY = useMotionValue(-100)
  const [isHovering, setIsHovering] = React.useState(false)
  const [isClicking, setIsClicking] = React.useState(false)
  const [cursorText, setCursorText] = React.useState('')
  const [isVisible, setIsVisible] = React.useState(false)
  const [trailDots, setTrailDots] = React.useState<TrailDot[]>([])
  const trailIdRef = React.useRef(0)
  const trailTimeoutRefs = React.useRef<ReturnType<typeof setTimeout>[]>([])

  const springConfig = { damping: 25, stiffness: 200, mass: 0.5 }
  const smoothX = useSpring(cursorX, springConfig)
  const smoothY = useSpring(cursorY, springConfig)
  const trailSpringX = useSpring(trailX, { damping: 15, stiffness: 100, mass: 0.8 })
  const trailSpringY = useSpring(trailY, { damping: 15, stiffness: 100, mass: 0.8 })

  React.useEffect(() => {
    // Immediately disable on touch/coarse devices.
    const isMobile = window.matchMedia('(pointer: coarse)').matches
    if (isMobile) return

    // Respect user's reduced-motion preference: disable animation loops.
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let lastTrailTime = 0
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX)
      cursorY.set(e.clientY)
      trailX.set(e.clientX)
      trailY.set(e.clientY)
      if (!isVisible && !prefersReduced) setIsVisible(true)
      if (prefersReduced) return

      const now = Date.now()
      if (now - lastTrailTime > 50) {
        lastTrailTime = now
        const id = trailIdRef.current++
        setTrailDots(prev => [...prev.slice(-8), { x: e.clientX, y: e.clientY, id, opacity: 0.5 }])
        const timeoutId = setTimeout(() => setTrailDots(prev => prev.filter(d => d.id !== id)), 500)
        trailTimeoutRefs.current.push(timeoutId)
      }
    }

    const handleMouseDown = () => setIsClicking(true)
    const handleMouseUp = () => setIsClicking(false)

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const interactive = target.closest('a, button, [data-cursor], input, textarea, select, [role="button"]')
      if (interactive) {
        setIsHovering(true)
        setCursorText(interactive.getAttribute('data-cursor') || '')
      }
    }

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const interactive = target.closest('a, button, [data-cursor], input, textarea, select, [role="button"]')
      if (interactive) {
        setIsHovering(false)
        setCursorText('')
      }
    }

    window.addEventListener('mousemove', moveCursor)
    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)
    document.addEventListener('mouseover', handleMouseOver)
    document.addEventListener('mouseout', handleMouseOut)

    return () => {
      window.removeEventListener('mousemove', moveCursor)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
      document.removeEventListener('mouseover', handleMouseOver)
      document.removeEventListener('mouseout', handleMouseOut)
      trailTimeoutRefs.current.forEach(clearTimeout)
      trailTimeoutRefs.current = []
    }
  }, [cursorX, cursorY, trailX, trailY, isVisible])

  if (!isVisible) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] hidden md:block">
      {trailDots.map((dot) => (
        <motion.div
          key={dot.id}
          className="absolute h-1.5 w-1.5 rounded-full bg-accent-magenta"
          style={{ left: dot.x, top: dot.y, translateX: '-50%', translateY: '-50%' }}
          initial={{ scale: 1, opacity: 0.5 }}
          animate={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      ))}

      <motion.div
        className="absolute rounded-full border border-accent-magenta/30"
        style={{ x: trailSpringX, y: trailSpringY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: isHovering ? 64 : 40,
          height: isHovering ? 64 : 40,
          borderWidth: isHovering ? 2 : 1,
          borderColor: isHovering ? 'hsl(var(--accent-magenta) / 0.5)' : 'hsl(var(--accent-magenta) / 0.2)',
        }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      />

      <motion.div
        className="absolute rounded-full bg-accent-magenta"
        style={{ x: smoothX, y: smoothY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: isClicking ? 6 : isHovering ? 8 : 6,
          height: isClicking ? 6 : isHovering ? 8 : 6,
          scale: isClicking ? 1.5 : 1,
        }}
        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
      />

      <motion.div
        className="absolute rounded-full bg-accent-magenta/20 blur-xl"
        style={{ x: smoothX, y: smoothY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: isHovering ? 80 : 40,
          height: isHovering ? 80 : 40,
          opacity: isHovering ? 0.6 : 0.3,
        }}
        transition={{ duration: 0.3 }}
      />

      {cursorText && (
        <motion.div
          className="absolute flex items-center justify-center rounded-full bg-foreground px-3 py-1 text-[10px] font-semibold text-background"
          style={{ x: smoothX, y: smoothY, translateX: '-50%', translateY: 24 }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
        >
          {cursorText}
        </motion.div>
      )}
    </div>
  )
}
