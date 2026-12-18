'use client'

import * as React from 'react'
import { motion } from 'framer-motion'

interface MorphingTextProps {
  texts: string[]
  className?: string
  interval?: number
}

export function MorphingText({ texts, className, interval = 3000 }: MorphingTextProps) {
  const [index, setIndex] = React.useState(0)

  React.useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % texts.length)
    }, interval)
    return () => clearInterval(timer)
  }, [texts.length, interval])

  return (
    <span className={`relative inline-block ${className}`}>
      <motion.span
        key={index}
        initial={{ y: 20, opacity: 0, filter: 'blur(4px)' }}
        animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
        exit={{ y: -20, opacity: 0, filter: 'blur(4px)' }}
        transition={{ duration: 0.4, ease: [0.33, 1, 0.68, 1] }}
        className="inline-block text-gradient"
      >
        {texts[index]}
      </motion.span>
    </span>
  )
}

interface LetterByLetterProps {
  text: string
  className?: string
  delay?: number
  staggerDelay?: number
}

export function LetterByLetter({
  text,
  className,
  delay = 0,
  staggerDelay = 0.03,
}: LetterByLetterProps) {
  return (
    <span className={className}>
      {text.split('').map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{
            duration: 0.5,
            delay: delay + i * staggerDelay,
            ease: [0.33, 1, 0.68, 1],
          }}
          className="inline-block"
          style={{ whiteSpace: char === ' ' ? 'pre' : undefined }}
        >
          {char}
        </motion.span>
      ))}
    </span>
  )
}
