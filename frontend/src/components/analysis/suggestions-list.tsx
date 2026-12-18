'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  FileText,
  Palette,
  Search,
  Zap,
} from 'lucide-react'

interface Suggestion {
  id: string
  category: 'content' | 'formatting' | 'keywords' | 'impact'
  priority: 'high' | 'medium' | 'low'
  title: string
  description: string
  example?: string
  section?: string
}

interface SuggestionsListProps {
  suggestions: Suggestion[]
  onApply?: (id: string) => void
  onApplyAll?: () => void
  className?: string
}

const categoryConfig = {
  content: { icon: FileText, label: 'Content', color: 'bg-blue-100 text-blue-700' },
  formatting: { icon: Palette, label: 'Formatting', color: 'bg-purple-100 text-purple-700' },
  keywords: { icon: Search, label: 'Keywords', color: 'bg-orange-100 text-orange-700' },
  impact: { icon: Zap, label: 'Impact', color: 'bg-green-100 text-green-700' },
}

const priorityConfig = {
  high: { variant: 'destructive' as const, label: 'High' },
  medium: { variant: 'warning' as const, label: 'Medium' },
  low: { variant: 'secondary' as const, label: 'Low' },
}

export function SuggestionsList({
  suggestions,
  onApply,
  onApplyAll,
  className,
}: SuggestionsListProps) {
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<string | null>(null)
  const [appliedIds, setAppliedIds] = React.useState<Set<string>>(new Set())

  const safeSuggestions = suggestions || []

  const filteredSuggestions = filter
    ? safeSuggestions.filter((s) => s.category === filter)
    : safeSuggestions

  if (safeSuggestions.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center text-sm text-gray-500">
          No suggestions available.
        </CardContent>
      </Card>
    )
  }

  const sortedSuggestions = [...filteredSuggestions].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })

  const handleApply = (id: string) => {
    setAppliedIds((prev) => new Set([...prev, id]))
    onApply?.(id)
  }

  const handleApplyAll = () => {
    const allIds = new Set(sortedSuggestions.map((s) => s.id))
    setAppliedIds(allIds)
    onApplyAll?.()
  }

  const categories = ['content', 'formatting', 'keywords', 'impact'] as const

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Improvement Suggestions</CardTitle>
        <Button variant="outline" size="sm" onClick={handleApplyAll} className="gap-2">
          <Sparkles className="h-3.5 w-3.5" />
          Apply All
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant={filter === null ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(null)}
            className="rounded-full"
          >
            All ({safeSuggestions.length})
          </Button>
          {categories.map((cat) => {
            const config = categoryConfig[cat]
            const count = safeSuggestions.filter((s) => s.category === cat).length
            return (
              <Button
                key={cat}
                variant={filter === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(filter === cat ? null : cat)}
                className="rounded-full gap-1.5"
              >
                <config.icon className="h-3.5 w-3.5" />
                {config.label} ({count})
              </Button>
            )
          })}
        </div>

        {/* Suggestions List */}
        <div className="space-y-3">
          {sortedSuggestions.map((suggestion) => {
            const isExpanded = expandedId === suggestion.id
            const isApplied = appliedIds.has(suggestion.id)
            const config = categoryConfig[suggestion.category]
            const pConfig = priorityConfig[suggestion.priority]

            return (
              <div
                key={suggestion.id}
                className={cn(
                  'rounded-xl border transition-all',
                  isApplied ? 'border-green-200 bg-green-50' : 'border-gray-200'
                )}
              >
                <button
                  onClick={() => setExpandedId(isExpanded ? null : suggestion.id)}
                  className="flex w-full items-center gap-3 p-4 text-left"
                >
                  <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', config.color)}>
                    <config.icon className="h-4 w-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{suggestion.title}</span>
                      <Badge variant={pConfig.variant} className="text-xs shrink-0">
                        {pConfig.label}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500 line-clamp-1">
                      {suggestion.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isApplied && (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    )}
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-gray-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-gray-100 p-4 space-y-3">
                    <p className="text-sm text-gray-600">{suggestion.description}</p>

                    {suggestion.example && (
                      <div className="rounded-lg bg-gray-50 p-3">
                        <p className="text-xs font-medium text-gray-500 mb-1">Example:</p>
                        <p className="text-sm text-gray-700">{suggestion.example}</p>
                      </div>
                    )}

                    {suggestion.section && (
                      <p className="text-xs text-gray-400">
                        Affects section: {suggestion.section}
                      </p>
                    )}

                    {!isApplied && (
                      <Button
                        size="sm"
                        onClick={() => handleApply(suggestion.id)}
                        className="gap-1.5"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Apply Suggestion
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )
          })}

          {sortedSuggestions.length === 0 && (
            <div className="py-8 text-center text-sm text-gray-500">
              No suggestions in this category.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
