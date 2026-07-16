'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { ScoreGauge } from '@/components/ai/score-gauge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface ScoreData {
  ats: number
  readability: number
  impact: number
  recruiter: number
  overall: number
}

interface ScoreBreakdown {
  label: string
  score: number
  description: string
}

interface ScoreDashboardProps {
  scores: ScoreData
  breakdown?: Record<string, ScoreBreakdown[]>
  previousScores?: ScoreData
  className?: string
}

function getScoreLabel(score: number): string {
  if (score < 50) return 'Needs Work'
  if (score < 75) return 'Good'
  return 'Excellent'
}

function getScoreVariant(score: number): 'destructive' | 'warning' | 'success' {
  if (score < 50) return 'destructive'
  if (score < 75) return 'warning'
  return 'success'
}

function ScoreTrend({ current, previous }: { current: number; previous?: number }) {
  if (previous === undefined) return null
  const diff = current - previous
  if (diff > 0) return <TrendingUp className="h-3.5 w-3.5 text-green-500" />
  if (diff < 0) return <TrendingDown className="h-3.5 w-3.5 text-red-500" />
  return <Minus className="h-3.5 w-3.5 text-gray-400" />
}

export function ScoreDashboard({
  scores,
  breakdown,
  previousScores,
  className,
}: ScoreDashboardProps) {
  const [showBreakdown, setShowBreakdown] = React.useState<string | null>(null)

  if (!scores) return null

  const scoreItems = [
    { key: 'ats', label: 'ATS Score', score: scores.ats ?? 0 },
    { key: 'readability', label: 'Readability', score: scores.readability ?? 0 },
    { key: 'impact', label: 'Impact Score', score: scores.impact ?? 0 },
    { key: 'recruiter', label: 'Recruiter Score', score: scores.recruiter ?? 0 },
  ]

  return (
    <div className={cn('space-y-6', className)}>
      {/* Overall Score */}
      <Card className="overflow-hidden">
        <CardContent className="p-8">
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <ScoreGauge score={scores.overall ?? 0} label="Overall Score" size="lg" />
              <Badge
                variant={getScoreVariant(scores.overall)}
                className="absolute -top-1 -right-1"
              >
                {getScoreLabel(scores.overall)}
              </Badge>
            </div>

            {previousScores && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <ScoreTrend current={scores.overall} previous={previousScores.overall} />
                <span>
                  {scores.overall - previousScores.overall > 0 ? '+' : ''}
                  {scores.overall - previousScores.overall} from last analysis
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Score Gauges Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {scoreItems.map((item) => (
          <Card
            key={item.key}
            className={cn(
              'cursor-pointer transition-all hover:shadow-md',
              showBreakdown === item.key && 'ring-2 ring-black'
            )}
            onClick={() =>
              setShowBreakdown(showBreakdown === item.key ? null : item.key)
            }
          >
            <CardContent className="p-6">
              <ScoreGauge score={item.score} label={item.label} size="sm" />
              {previousScores && (
                <div className="mt-2 flex items-center justify-center gap-1 text-xs text-gray-500">
                  <ScoreTrend
                    current={item.score}
                    previous={previousScores[item.key as keyof ScoreData]}
                  />
                  <span>
                    {item.score -
                      (previousScores[item.key as keyof ScoreData] || 0) >
                    0
                      ? '+'
                      : ''}
                    {item.score -
                      (previousScores[item.key as keyof ScoreData] || 0)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Breakdown Panel */}
      {showBreakdown && breakdown?.[showBreakdown] && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {scoreItems.find((i) => i.key === showBreakdown)?.label} Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {breakdown[showBreakdown].map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{item.label}</span>
                    <span className="text-sm text-gray-500">{item.score}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-500',
                        item.score < 50
                          ? 'bg-red-500'
                          : item.score < 75
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      )}
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500">{item.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
