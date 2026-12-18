'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'

interface AiLoadingProps {
  message?: string
  progress?: number
  onCancel?: () => void
  className?: string
}

export function AiLoading({
  message = 'AI is thinking...',
  progress,
  onCancel,
  className,
}: AiLoadingProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4 py-12', className)}>
      <div className="relative flex items-center gap-2">
        <span className="inline-block h-2.5 w-2.5 animate-[bounce_1s_infinite] rounded-full bg-black [animation-delay:0ms]" />
        <span className="inline-block h-2.5 w-2.5 animate-[bounce_1s_infinite] rounded-full bg-black [animation-delay:150ms]" />
        <span className="inline-block h-2.5 w-2.5 animate-[bounce_1s_infinite] rounded-full bg-black [animation-delay:300ms]" />
      </div>

      <p className="text-sm font-medium text-gray-600">{message}</p>

      {progress !== undefined && (
        <div className="w-48">
          <div className="mb-1 flex justify-between text-xs text-gray-500">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-black transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {onCancel && (
        <button
          onClick={onCancel}
          className="mt-2 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm text-gray-500 transition-colors hover:bg-gray-100 hover:text-black"
        >
          <X className="h-3.5 w-3.5" />
          Cancel
        </button>
      )}
    </div>
  )
}
