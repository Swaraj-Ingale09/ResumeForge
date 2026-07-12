'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { AiLoading } from '@/components/ai/ai-loading'
import { ScoreGauge } from '@/components/ai/score-gauge'
import {
  Check,
  X,
  ArrowRight,
  Sparkles,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
} from 'lucide-react'

interface Change {
  id: string
  section: string
  type: 'add' | 'modify' | 'remove'
  before: string
  after: string
  accepted?: boolean
}

interface ResumeOptimizerProps {
  currentScore: number
  optimizedScore: number
  changes: Change[]
  onOptimize?: () => void
  onAcceptChange?: (id: string) => void
  onRejectChange?: (id: string) => void
  onAcceptAll?: () => void
  onRejectAll?: () => void
  isOptimizing?: boolean
  className?: string
}

export function ResumeOptimizer({
  currentScore,
  optimizedScore,
  changes,
  onOptimize,
  onAcceptChange,
  onRejectChange,
  onAcceptAll,
  onRejectAll,
  isOptimizing = false,
  className,
}: ResumeOptimizerProps) {
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [acceptedIds, setAcceptedIds] = React.useState<Set<string>>(new Set())
  const [rejectedIds, setRejectedIds] = React.useState<Set<string>>(new Set())

  const handleAccept = (id: string) => {
    setAcceptedIds((prev) => new Set([...prev, id]))
    setRejectedIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    onAcceptChange?.(id)
  }

  const handleReject = (id: string) => {
    setRejectedIds((prev) => new Set([...prev, id]))
    setAcceptedIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    onRejectChange?.(id)
  }

  const handleAcceptAll = () => {
    const allIds = new Set(changes.map((c) => c.id))
    setAcceptedIds(allIds)
    setRejectedIds(new Set())
    onAcceptAll?.()
  }

  const handleRejectAll = () => {
    const allIds = new Set(changes.map((c) => c.id))
    setRejectedIds(allIds)
    setAcceptedIds(new Set())
    onRejectAll?.()
  }

  const scoreImprovement = optimizedScore - currentScore

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Resume Optimizer</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRejectAll} className="gap-1.5">
            <X className="h-3.5 w-3.5" />
            Reject All
          </Button>
          <Button size="sm" onClick={handleAcceptAll} className="gap-1.5">
            <Check className="h-3.5 w-3.5" />
            Accept All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Score Comparison */}
        <div className="flex items-center justify-center gap-8 rounded-xl bg-gray-50 p-6">
          <div className="text-center">
            <ScoreGauge score={currentScore} label="Current" size="sm" />
          </div>

          <div className="flex flex-col items-center gap-1">
            <ArrowRight className="h-6 w-6 text-gray-400" />
            {scoreImprovement > 0 && (
              <Badge variant="success" className="text-xs">
                +{scoreImprovement} points
              </Badge>
            )}
          </div>

          <div className="text-center">
            <ScoreGauge score={optimizedScore} label="Optimized" size="sm" />
          </div>
        </div>

        {/* Optimize Button */}
        {!isOptimizing && changes.length === 0 && (
          <Button onClick={onOptimize} className="w-full gap-2" size="lg">
            <Sparkles className="h-4 w-4" />
            Optimize Resume for This Job
          </Button>
        )}

        {/* Loading */}
        {isOptimizing && (
          <AiLoading message="Optimizing your resume..." onCancel={() => {}} />
        )}

        {/* Changes List */}
        {changes.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">
                {acceptedIds.size} accepted, {rejectedIds.size} rejected,{' '}
                {changes.length - acceptedIds.size - rejectedIds.size} pending
              </span>
            </div>

            {changes.map((change) => {
              const isExpanded = expandedId === change.id
              const isAccepted = acceptedIds.has(change.id)
              const isRejected = rejectedIds.has(change.id)

              return (
                <div
                  key={change.id}
                  className={cn(
                    'rounded-xl border transition-all',
                    isAccepted
                      ? 'border-green-200 bg-green-50'
                      : isRejected
                      ? 'border-red-200 bg-red-50'
                      : 'border-gray-200'
                  )}
                >
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : change.id)}
                    className="flex w-full items-center justify-between p-4 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'flex h-6 w-6 items-center justify-center rounded-full',
                          change.type === 'add'
                            ? 'bg-green-100'
                            : change.type === 'remove'
                            ? 'bg-red-100'
                            : 'bg-blue-100'
                        )}
                      >
                        {change.type === 'add' ? (
                          <Plus className="h-3.5 w-3.5 text-green-600" />
                        ) : change.type === 'remove' ? (
                          <Minus className="h-3.5 w-3.5 text-red-600" />
                        ) : (
                          <ArrowRight className="h-3.5 w-3.5 text-blue-600" />
                        )}
                      </div>
                      <div>
                        <span className="text-sm font-medium">{change.section}</span>
                        <Badge variant="secondary" className="ml-2 text-xs capitalize">
                          {change.type}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isAccepted && <Check className="h-4 w-4 text-green-500" />}
                      {isRejected && <X className="h-4 w-4 text-red-500" />}
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-gray-100 p-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Badge variant="secondary" className="text-xs">
                            Before
                          </Badge>
                          <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                            {change.before || '(empty)'}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Badge variant="success" className="text-xs">
                            After
                          </Badge>
                          <p className="rounded-lg bg-green-50 p-3 text-sm text-gray-700">
                            {change.after}
                          </p>
                        </div>
                      </div>

                      {!isAccepted && !isRejected && (
                        <div className="mt-4 flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleAccept(change.id)}
                            className="gap-1.5"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReject(change.id)}
                            className="gap-1.5"
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
