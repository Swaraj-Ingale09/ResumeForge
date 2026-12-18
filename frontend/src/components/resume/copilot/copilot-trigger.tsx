'use client'

import * as React from 'react'
import { CopilotToolbar } from './copilot-toolbar'
import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { api } from '@/lib/api'

interface CopilotTriggerProps {
  id: string
  value: string
  onValueChange: (value: string) => void
  children: React.ReactNode
}

export function CopilotTrigger({ id, value, onValueChange, children }: CopilotTriggerProps) {
  const [showCopilot, setShowCopilot] = React.useState(false)
  const [position, setPosition] = React.useState({ top: 0, right: 0 })
  const containerRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setShowCopilot((prev) => !prev)
      }
      if (e.key === 'Escape') {
        setShowCopilot(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  React.useEffect(() => {
    if (showCopilot && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      setPosition({ top: -8, right: 0 })
    }
  }, [showCopilot])

  const handleRewrite = async (actionId: string): Promise<string[]> => {
    try {
      const data = await api.post<{ alternatives: string[] }>('/ai/rewrite/', {
        text: value,
        action: actionId,
        context: id,
      })
      return data.alternatives || []
    } catch {
      return []
    }
  }

  return (
    <div ref={containerRef} className="relative">
      {children}
      {/* Sparkle trigger button */}
      <button
        ref={triggerRef}
        onClick={() => setShowCopilot(!showCopilot)}
        className={cn(
          'absolute -top-2 -right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full transition-all',
          showCopilot
            ? 'bg-purple-500 text-white shadow-lg'
            : 'bg-purple-100 text-purple-600 opacity-0 group-hover:opacity-100 hover:bg-purple-200 hover:shadow-md'
        )}
        title="AI Rewrite (Cmd+K)"
      >
        <Sparkles className="h-3 w-3" />
      </button>

      {/* Copilot popover */}
      {showCopilot && (
        <div
          className="absolute z-50 animate-in fade-in slide-in-from-top-2"
          style={{ top: position.top, right: position.right }}
        >
          <CopilotToolbar
            text={value}
            onApply={onValueChange}
            onRewrite={handleRewrite}
            onClose={() => setShowCopilot(false)}
          />
        </div>
      )}
    </div>
  )
}
