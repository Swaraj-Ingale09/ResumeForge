'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface ScoreGaugeProps {
  score: number
  label: string
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

function getScoreColor(score: number): string {
  if (score < 50) return '#ef4444'
  if (score < 75) return '#eab308'
  return '#22c55e'
}

function getScoreColorClass(score: number): string {
  if (score < 50) return 'text-red-500'
  if (score < 75) return 'text-yellow-500'
  return 'text-green-500'
}

const sizeConfig = {
  sm: { width: 80, stroke: 6, fontSize: 'text-lg', labelSize: 'text-xs' },
  md: { width: 120, stroke: 8, fontSize: 'text-2xl', labelSize: 'text-sm' },
  lg: { width: 160, stroke: 10, fontSize: 'text-3xl', labelSize: 'text-base' },
}

export function ScoreGauge({
  score,
  label,
  size = 'md',
  showLabel = true,
  className,
}: ScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = React.useState(0)
  const config = sizeConfig[size]
  const radius = (config.width - config.stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (animatedScore / 100) * circumference

  React.useEffect(() => {
    const duration = 1000
    const startTime = performance.now()

    function animate(currentTime: number) {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setAnimatedScore(Math.round(eased * score))
      if (progress < 1) requestAnimationFrame(animate)
    }

    requestAnimationFrame(animate)
  }, [score])

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <div className="relative" style={{ width: config.width, height: config.width }}>
        <svg
          width={config.width}
          height={config.width}
          viewBox={`0 0 ${config.width} ${config.width}`}
          className="-rotate-90"
        >
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth={config.stroke}
          />
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            fill="none"
            stroke={getScoreColor(animatedScore)}
            strokeWidth={config.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn('font-bold', config.fontSize, getScoreColorClass(animatedScore))}>
            {animatedScore}
          </span>
        </div>
      </div>
      {showLabel && (
        <span className={cn('font-medium text-gray-600', config.labelSize)}>{label}</span>
      )}
    </div>
  )
}
