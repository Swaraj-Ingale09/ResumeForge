'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, Check, Sparkles, ChevronDown, ChevronUp } from 'lucide-react'

interface BulletImprovement {
  id: string
  original: string
  better: string
  best: string
  applied?: boolean
}

interface BulletImproverProps {
  bullets: BulletImprovement[]
  onApply?: (id: string, version: 'better' | 'best') => void
  onApplyAll?: () => void
  className?: string
}

export function BulletImprover({
  bullets,
  onApply,
  onApplyAll,
  className,
}: BulletImproverProps) {
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [appliedBullets, setAppliedBullets] = React.useState<Set<string>>(new Set())

  const handleApply = (id: string, version: 'better' | 'best') => {
    setAppliedBullets((prev) => new Set([...prev, id]))
    onApply?.(id, version)
  }

  const handleApplyAll = () => {
    const allIds = new Set((bullets || []).map((b) => b.id))
    setAppliedBullets(allIds)
    onApplyAll?.()
  }

  if (!bullets || bullets.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center text-sm text-gray-500">
          No bullet points to improve.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Bullet Point Improvements</CardTitle>
        <Button variant="outline" size="sm" onClick={handleApplyAll} className="gap-2">
          <Check className="h-3.5 w-3.5" />
          Apply All Best
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {bullets.map((bullet) => {
          const isExpanded = expandedId === bullet.id
          const isApplied = appliedBullets.has(bullet.id)

          return (
            <div
              key={bullet.id}
              className={cn(
                'rounded-xl border transition-all',
                isApplied ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-white'
              )}
            >
              <button
                onClick={() => setExpandedId(isExpanded ? null : bullet.id)}
                className="flex w-full items-center justify-between p-4 text-left"
              >
                <div className="flex items-center gap-3">
                  {isApplied ? (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500">
                      <Check className="h-3.5 w-3.5 text-white" />
                    </div>
                  ) : (
                    <Sparkles className="h-4 w-4 text-purple-500" />
                  )}
                  <span className="line-clamp-1 text-sm text-gray-700">
                    {bullet.original}
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-gray-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                )}
              </button>

              {isExpanded && (
                <div className="border-t border-gray-100 p-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    {/* Original */}
                    <div className="space-y-2">
                      <Badge variant="secondary" className="text-xs">
                        Original
                      </Badge>
                      <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                        {bullet.original}
                      </p>
                    </div>

                    {/* Better */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="warning" className="text-xs">
                          Better
                        </Badge>
                        {!isApplied && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleApply(bullet.id, 'better')}
                            className="h-6 text-xs"
                          >
                            Apply
                          </Button>
                        )}
                      </div>
                      <p className="rounded-lg bg-yellow-50 p-3 text-sm text-gray-700">
                        {bullet.better}
                      </p>
                    </div>

                    {/* Best */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="success" className="text-xs">
                          Best
                        </Badge>
                        {!isApplied && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleApply(bullet.id, 'best')}
                            className="h-6 text-xs"
                          >
                            Apply
                          </Button>
                        )}
                      </div>
                      <p className="rounded-lg bg-green-50 p-3 text-sm text-gray-700">
                        {bullet.best}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                    <ArrowRight className="h-3 w-3" />
                    <span>
                      Improvements: stronger action verbs, quantified impact, clearer results
                    </span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
