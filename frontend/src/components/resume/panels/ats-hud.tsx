'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { analyzeATS } from '@/lib/ats-engine'
import { cn } from '@/lib/utils'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ATSHudPopover } from './ats-hud-popover'
import { BarChart3 } from 'lucide-react'

export function ATSHud() {
  const { currentResume } = useResumeStore()
  const [open, setOpen] = React.useState(false)

  const atsScore = React.useMemo(() => {
    if (!currentResume) return null
    return analyzeATS(currentResume)
  }, [currentResume])

  if (!atsScore) return null

  const score = atsScore.overall
  const color =
    score >= 80 ? 'text-green-600' :
    score >= 60 ? 'text-amber-600' :
    'text-red-600'

  const bgColor =
    score >= 80 ? 'bg-green-50 border-green-200' :
    score >= 60 ? 'bg-amber-50 border-amber-200' :
    'bg-red-50 border-red-200'

  const ringColor =
    score >= 80 ? '#16a34a' :
    score >= 60 ? '#d97706' :
    '#dc2626'

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            'flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-all hover:shadow-md',
            bgColor
          )}
        >
          <div className="relative h-6 w-6">
            <svg className="h-6 w-6" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15" fill="none" stroke="#e5e7eb" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15" fill="none"
                stroke={ringColor}
                strokeWidth="3"
                strokeDasharray={`${score * 0.942} 94.2`}
                strokeLinecap="round"
                transform="rotate(-90 18 18)"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <BarChart3 className="h-2.5 w-2.5" style={{ color: ringColor }} />
            </div>
          </div>
          <span className={cn('font-bold', color)}>{score}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <ATSHudPopover atsScore={atsScore} onClose={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  )
}
