'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Check, X, Lightbulb } from 'lucide-react'

interface AiSuggestionProps {
  suggestion: string
  confidence?: number
  source?: string
  onAccept?: () => void
  onDismiss?: () => void
  className?: string
}

export function AiSuggestion({
  suggestion,
  confidence,
  source,
  onAccept,
  onDismiss,
  className,
}: AiSuggestionProps) {
  const [isDismissed, setIsDismissed] = React.useState(false)

  if (isDismissed) return null

  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 transition-all hover:shadow-sm',
        className
      )}
    >
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-block-lilac">
        <Lightbulb className="h-4 w-4 text-purple-700" />
      </div>

      <div className="flex-1 space-y-2">
        <p className="text-sm leading-relaxed text-gray-700">{suggestion}</p>

        <div className="flex flex-wrap items-center gap-2">
          {confidence !== undefined && (
            <Badge variant="secondary" className="text-xs">
              {confidence}% confidence
            </Badge>
          )}
          {source && (
            <span className="text-xs text-gray-400">Source: {source}</span>
          )}
        </div>
      </div>

      {(onAccept || onDismiss) && (
        <div className="flex shrink-0 gap-1.5">
          {onAccept && (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => {
                onAccept()
                setIsDismissed(true)
              }}
              className="h-8 w-8 text-green-600 hover:bg-green-50 hover:text-green-700"
            >
              <Check className="h-4 w-4" />
            </Button>
          )}
          {onDismiss && (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => {
                onDismiss()
                setIsDismissed(true)
              }}
              className="h-8 w-8 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
