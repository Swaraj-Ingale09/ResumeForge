'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number
  max?: number
  label?: string
  showValue?: boolean
  indeterminate?: boolean
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, max = 100, label, showValue = false, indeterminate = false, ...props }, ref) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

    return (
      <div className="w-full">
        {(label || showValue) && (
          <div className="flex items-center justify-between mb-1">
            {label && <span className="text-sm font-medium text-foreground">{label}</span>}
            {showValue && <span className="text-sm text-muted-foreground">{Math.round(percentage)}%</span>}
          </div>
        )}
        <div
          ref={ref}
          className={cn('relative h-3 w-full overflow-hidden rounded-full bg-muted', className)}
          role="progressbar"
          aria-valuenow={indeterminate ? undefined : value}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-label={label}
          {...props}
        >
          <div
            className={cn(
              'h-full rounded-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-500',
              indeterminate && 'animate-[indeterminate_1.5s_ease-in-out_infinite]'
            )}
            style={indeterminate ? undefined : { width: `${percentage}%` }}
          />
        </div>
      </div>
    )
  }
)
Progress.displayName = 'Progress'

export { Progress }
