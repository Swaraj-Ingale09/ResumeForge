'use client'

import * as React from 'react'
import { COPILOT_ACTIONS, type CopilotAction, type CopilotActionId } from './copilot-actions'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Sparkles,
  Minimize2,
  Maximize2,
  Briefcase,
  CheckCircle,
  TrendingUp,
  Target,
  Loader2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Sparkles,
  Minimize2,
  Maximize2,
  Briefcase,
  CheckCircle,
  TrendingUp,
  Target,
}

interface CopilotToolbarProps {
  text: string
  onApply: (text: string) => void
  onRewrite: (actionId: CopilotActionId) => Promise<string[]>
  onClose: () => void
}

export function CopilotToolbar({ text, onApply, onRewrite, onClose }: CopilotToolbarProps) {
  const [loading, setLoading] = React.useState(false)
  const [alternatives, setAlternatives] = React.useState<string[]>([])
  const [selectedIdx, setSelectedIdx] = React.useState<number | null>(null)
  const [customPrompt, setCustomPrompt] = React.useState('')
  const [showCustom, setShowCustom] = React.useState(false)

  const handleAction = async (action: CopilotAction) => {
    setLoading(true)
    setAlternatives([])
    setSelectedIdx(null)
    try {
      const results = await onRewrite(action.id)
      setAlternatives(results)
    } catch {
      setAlternatives([])
    } finally {
      setLoading(false)
    }
  }

  const handleCustomRewrite = async () => {
    if (!customPrompt.trim()) return
    setLoading(true)
    setAlternatives([])
    setSelectedIdx(null)
    try {
      const results = await onRewrite('improve')
      setAlternatives(results)
    } catch {
      setAlternatives([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-80 rounded-xl border border-border bg-card shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-purple-500" />
          <span className="text-xs font-semibold">AI Rewrite</span>
        </div>
        <button
          onClick={onClose}
          className="rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        >
          ✕
        </button>
      </div>

      {/* Action buttons */}
      {!showCustom && (
        <div className="grid grid-cols-2 gap-1.5 p-2">
          {COPILOT_ACTIONS.map((action) => {
            const Icon = ICON_MAP[action.icon] || Sparkles
            return (
              <button
                key={action.id}
                onClick={() => handleAction(action)}
                disabled={loading}
                className={cn(
                  'flex items-center gap-2 rounded-lg border border-gray-100 px-2.5 py-2 text-left text-xs transition-all hover:border-purple-200 hover:bg-purple-50',
                  loading && 'pointer-events-none opacity-50'
                )}
              >
                <Icon className="h-3.5 w-3.5 text-purple-500 shrink-0" />
                <div>
                  <p className="font-medium">{action.label}</p>
                  <p className="text-gray-400">{action.description}</p>
                </div>
              </button>
            )
          })}
          <button
            onClick={() => setShowCustom(true)}
            className="col-span-2 flex items-center justify-center gap-2 rounded-lg border border-dashed border-gray-200 px-2.5 py-2 text-xs text-gray-500 transition-all hover:border-purple-200 hover:bg-purple-50 hover:text-purple-600"
          >
            Custom prompt...
          </button>
        </div>
      )}

      {/* Custom prompt */}
      {showCustom && (
        <div className="space-y-2 p-2">
          <Textarea
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Describe how to rewrite this text..."
            rows={3}
            className="text-xs resize-none"
            autoFocus
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={handleCustomRewrite}
              disabled={loading || !customPrompt.trim()}
              className="flex-1 gap-1 text-xs"
            >
              {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
              Rewrite
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => { setShowCustom(false); setCustomPrompt('') }}
              className="text-xs"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center gap-2 py-6">
          <Loader2 className="h-4 w-4 animate-spin text-purple-500" />
          <span className="text-xs text-gray-500">Rewriting...</span>
        </div>
      )}

      {/* Results */}
      {!loading && alternatives.length > 0 && (
        <div className="space-y-2 border-t border-gray-100 p-2">
          <p className="text-xs font-medium text-gray-500">Suggested rewrites:</p>
          <div className="max-h-48 space-y-1.5 overflow-y-auto">
            {alternatives.map((alt, i) => (
              <button
                key={i}
                onClick={() => setSelectedIdx(selectedIdx === i ? null : i)}
                className={cn(
                  'w-full rounded-lg border p-2.5 text-left text-xs transition-all',
                  selectedIdx === i
                    ? 'border-purple-300 bg-purple-50'
                    : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                )}
              >
                <p className="line-clamp-3 text-gray-700">{alt}</p>
              </button>
            ))}
          </div>
          {/* Apply buttons */}
          <div className="flex gap-2 pt-1">
            {selectedIdx !== null && (
              <Button
                size="sm"
                onClick={() => {
                  onApply(alternatives[selectedIdx])
                  onClose()
                }}
                className="flex-1 gap-1 text-xs"
              >
                <ArrowRight className="h-3 w-3" /> Apply This
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => { setAlternatives([]); setSelectedIdx(null) }}
              className="text-xs"
            >
              <RotateCcw className="h-3 w-3 mr-1" /> Try Again
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
