'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
} from 'lucide-react'

interface AtsCheck {
  section: string
  passed: boolean
  score: number
  message: string
  warning?: string
}

interface KeywordDensity {
  keyword: string
  count: number
  density: number
  recommended: number
}

interface AtsCheckerProps {
  overallScore: number
  checks: AtsCheck[]
  keywordDensity: KeywordDensity[]
  formatWarnings: string[]
  className?: string
}

export function AtsChecker({
  overallScore,
  checks,
  keywordDensity,
  formatWarnings,
  className,
}: AtsCheckerProps) {
  const [activeTab, setActiveTab] = React.useState<'checks' | 'keywords' | 'warnings'>('checks')

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">ATS Compatibility Check</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall ATS Score */}
        <div className="flex items-center gap-4 rounded-xl bg-gray-50 p-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
            <FileText className="h-6 w-6 text-gray-700" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">{overallScore}%</span>
              <Badge
                variant={
                  overallScore >= 75 ? 'success' : overallScore >= 50 ? 'warning' : 'destructive'
                }
              >
                {overallScore >= 75 ? 'ATS Friendly' : overallScore >= 50 ? 'Needs Work' : 'At Risk'}
              </Badge>
            </div>
            <p className="text-sm text-gray-500">ATS Compatibility Score</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 rounded-full bg-gray-100 p-1">
          {(['checks', 'keywords', 'warnings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'flex-1 rounded-full px-4 py-2 text-sm font-medium transition-all',
                activeTab === tab
                  ? 'bg-black text-white'
                  : 'text-gray-600 hover:text-black'
              )}
            >
              {tab === 'checks' && 'Section Checks'}
              {tab === 'keywords' && 'Keyword Density'}
              {tab === 'warnings' && `Warnings (${formatWarnings.length})`}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'checks' && (
          <div className="space-y-3">
            {checks.map((check, idx) => (
              <div
                key={idx}
                className={cn(
                  'flex items-start gap-3 rounded-lg border p-4',
                  check.passed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                )}
              >
                {check.passed ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{check.section}</span>
                    <span className="text-sm text-gray-500">{check.score}%</span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{check.message}</p>
                  {check.warning && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-600">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {check.warning}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'keywords' && (
          <div className="space-y-4">
            {keywordDensity.map((kw, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{kw.keyword}</span>
                  <span className="text-xs text-gray-500">
                    {kw.count} occurrences ({kw.density.toFixed(1)}%)
                  </span>
                </div>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      kw.density >= kw.recommended
                        ? 'bg-green-500'
                        : kw.density >= kw.recommended * 0.5
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    )}
                    style={{ width: `${Math.min((kw.density / kw.recommended) * 100, 100)}%` }}
                  />
                  <div
                    className="absolute top-0 h-full w-0.5 bg-black"
                    style={{ left: `${Math.min((kw.recommended / Math.max(kw.density, kw.recommended)) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500">
                  Recommended: {kw.recommended.toFixed(1)}%
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'warnings' && (
          <div className="space-y-3">
            {formatWarnings.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 p-4 text-sm text-green-700">
                <CheckCircle2 className="h-5 w-5" />
                No format warnings found. Your resume is ATS-friendly.
              </div>
            ) : (
              formatWarnings.map((warning, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4"
                >
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                  <p className="text-sm text-gray-700">{warning}</p>
                </div>
              ))
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
