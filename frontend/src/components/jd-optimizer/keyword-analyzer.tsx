'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { CheckCircle2, XCircle, Plus, Search, TrendingUp } from 'lucide-react'

interface Keyword {
  keyword: string
  found: boolean
  importance: 'high' | 'medium' | 'low'
  category?: string
}

interface KeywordAnalyzerProps {
  keywords: Keyword[]
  matchPercentage: number
  onAddKeyword?: (keyword: string) => void
  onAddAll?: () => void
  className?: string
}

const importanceConfig = {
  high: { variant: 'destructive' as const, label: 'High' },
  medium: { variant: 'warning' as const, label: 'Medium' },
  low: { variant: 'secondary' as const, label: 'Low' },
}

export function KeywordAnalyzer({
  keywords,
  matchPercentage,
  onAddKeyword,
  onAddAll,
  className,
}: KeywordAnalyzerProps) {
  const [filter, setFilter] = React.useState<'all' | 'missing' | 'found'>('all')
  const [addedKeywords, setAddedKeywords] = React.useState<Set<string>>(new Set())

  const missingKeywords = keywords.filter((k) => !k.found)
  const foundKeywords = keywords.filter((k) => k.found)

  const filteredKeywords = filter === 'all'
    ? keywords
    : filter === 'missing'
    ? missingKeywords
    : foundKeywords

  const sortedKeywords = [...filteredKeywords].sort((a, b) => {
    const importanceOrder = { high: 0, medium: 1, low: 2 }
    return importanceOrder[a.importance] - importanceOrder[b.importance]
  })

  const handleAddKeyword = (keyword: string) => {
    setAddedKeywords((prev) => new Set([...prev, keyword]))
    onAddKeyword?.(keyword)
  }

  const handleAddAll = () => {
    const allMissing = new Set(missingKeywords.map((k) => k.keyword))
    setAddedKeywords(allMissing)
    onAddAll?.()
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Keyword Analysis</CardTitle>
        {missingKeywords.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleAddAll} className="gap-2">
            <Plus className="h-3.5 w-3.5" />
            Add All Missing ({missingKeywords.length})
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Match Percentage */}
        <div className="rounded-xl bg-gray-50 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">Keyword Match</span>
            <span className="text-lg font-bold">{matchPercentage}%</span>
          </div>
          <Progress value={matchPercentage} className="h-3" />
          <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
              {foundKeywords.length} found
            </span>
            <span className="flex items-center gap-1">
              <XCircle className="h-3.5 w-3.5 text-red-500" />
              {missingKeywords.length} missing
            </span>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 rounded-full bg-gray-100 p-1">
          {(['all', 'missing', 'found'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'flex-1 rounded-full px-4 py-2 text-sm font-medium transition-all capitalize',
                filter === f
                  ? 'bg-black text-white'
                  : 'text-gray-600 hover:text-black'
              )}
            >
              {f} ({f === 'all' ? keywords.length : f === 'missing' ? missingKeywords.length : foundKeywords.length})
            </button>
          ))}
        </div>

        {/* Keywords List */}
        <div className="space-y-2">
          {sortedKeywords.map((kw) => {
            const isAdded = addedKeywords.has(kw.keyword)
            return (
              <div
                key={kw.keyword}
                className={cn(
                  'flex items-center justify-between rounded-lg border p-3 transition-all',
                  kw.found ? 'border-green-200 bg-green-50' : 'border-gray-200'
                )}
              >
                <div className="flex items-center gap-3">
                  {kw.found ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-400" />
                  )}
                  <div>
                    <span className="text-sm font-medium">{kw.keyword}</span>
                    {kw.category && (
                      <span className="ml-2 text-xs text-gray-400">{kw.category}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={importanceConfig[kw.importance].variant} className="text-xs">
                    {importanceConfig[kw.importance].label}
                  </Badge>
                  {!kw.found && !isAdded && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleAddKeyword(kw.keyword)}
                      className="h-7 text-xs gap-1"
                    >
                      <Plus className="h-3 w-3" />
                      Add
                    </Button>
                  )}
                  {isAdded && (
                    <Badge variant="success" className="text-xs">
                      Added
                    </Badge>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Skill Gap Visualization */}
        {missingKeywords.length > 0 && (
          <div className="rounded-xl border border-gray-200 p-4">
            <div className="mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium">Skill Gap Analysis</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {missingKeywords.map((kw) => (
                <Badge
                  key={kw.keyword}
                  variant="outline"
                  className="cursor-pointer hover:bg-black hover:text-white transition-colors"
                  onClick={() => handleAddKeyword(kw.keyword)}
                >
                  <Search className="mr-1 h-3 w-3" />
                  {kw.keyword}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
