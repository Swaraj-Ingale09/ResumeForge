'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Search,
  Zap,
  ArrowRight,
  Shield,
  Target,
  Layout,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Bot,
} from 'lucide-react'

interface ATSDetection {
  detected: boolean
  ats_name: string | null
  ats_key: string | null
  confidence: number
  candidates: Array<{
    ats_key: string
    ats_name: string
    confidence: number
    matched_patterns: string[]
    tips: string[]
  }>
  tips: string[]
}

interface ATSCompatibility {
  overall_score: number
  keyword_match: number
  format_score: number
  section_score: number
  found_keywords: string[]
  missing_keywords: string[]
  total_keywords: number
  keyword_density: number
  suggestions: Array<{
    type: string
    priority: string
    title: string
    description: string
    keywords_to_add?: string[]
    tips?: string[]
    estimated_impact: string
  }>
  ats_detected: boolean
  ats_name: string | null
  ats_key: string | null
  ats_specific_tips: string[]
}

interface ATSReportProps {
  detection: ATSDetection | null
  compatibility: ATSCompatibility | null
  onApplyFix?: (suggestion: any) => void
  className?: string
}

function ScoreGauge({ score, label, size = 'md' }: { score: number; label: string; size?: 'sm' | 'md' | 'lg' }) {
  const getColor = (s: number) => {
    if (s >= 80) return 'text-green-500'
    if (s >= 60) return 'text-yellow-500'
    if (s >= 40) return 'text-orange-500'
    return 'text-red-500'
  }

  const getBgColor = (s: number) => {
    if (s >= 80) return 'bg-green-500'
    if (s >= 60) return 'bg-yellow-500'
    if (s >= 40) return 'bg-orange-500'
    return 'bg-red-500'
  }

  const sizeClasses = {
    sm: 'h-16 w-16',
    md: 'h-24 w-24',
    lg: 'h-32 w-32',
  }

  const textClasses = {
    sm: 'text-xl',
    md: 'text-3xl',
    lg: 'text-4xl',
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={cn('relative', sizeClasses[size])}>
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-gray-200"
          />
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(score / 100) * 251.2} 251.2`}
            className={cn('transition-all duration-1000', getBgColor(score))}
            stroke="currentColor"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('font-bold', textClasses[size], getColor(score))}>{score}</span>
        </div>
      </div>
      <span className="text-xs text-gray-500 text-center">{label}</span>
    </div>
  )
}

export function ATSReport({ detection, compatibility, onApplyFix, className }: ATSReportProps) {
  const [activeTab, setActiveTab] = React.useState('overview')
  const [expandedSuggestion, setExpandedSuggestion] = React.useState<number | null>(null)

  if (!detection && !compatibility) {
    return (
      <Card className={className}>
        <CardContent className="py-12 text-center text-gray-500">
          <Search className="mx-auto mb-3 h-8 w-8 opacity-50" />
          <p>Paste a job description to detect the ATS and analyze compatibility.</p>
        </CardContent>
      </Card>
    )
  }

  const overallScore = compatibility?.overall_score ?? 0
  const keywordMatch = compatibility?.keyword_match ?? 0
  const formatScore = compatibility?.format_score ?? 0
  const sectionScore = compatibility?.section_score ?? 0

  const highPrioritySuggestions = compatibility?.suggestions.filter(s => s.priority === 'high') ?? []
  const medPrioritySuggestions = compatibility?.suggestions.filter(s => s.priority === 'medium') ?? []
  const lowPrioritySuggestions = compatibility?.suggestions.filter(s => s.priority === 'low') ?? []

  return (
    <div className={cn('space-y-6', className)}>
      {/* Detected ATS Banner */}
      {detection?.detected && (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="flex items-center gap-4 py-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
              <Bot className="h-6 w-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-900">ATS Detected: {detection.ats_name}</span>
                <Badge variant="outline" className="border-blue-300 text-blue-700">
                  {detection.confidence}% confidence
                </Badge>
              </div>
              <p className="mt-0.5 text-sm text-blue-700">
                Tailoring your resume for {detection.ats_name} will improve your chances.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Score Overview */}
      {compatibility && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              ATS Compatibility Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
              <ScoreGauge score={overallScore} label="Overall Score" size="lg" />
              <div className="flex-1 grid gap-4 md:grid-cols-3 w-full">
                <ScoreGauge score={keywordMatch} label="Keyword Match" size="sm" />
                <ScoreGauge score={formatScore} label="Format Score" size="sm" />
                <ScoreGauge score={sectionScore} label="Section Score" size="sm" />
              </div>
            </div>

            {/* Keyword Stats */}
            <div className="mt-6 flex flex-wrap items-center gap-4 rounded-lg bg-gray-50 p-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">{compatibility.found_keywords.length} keywords found</span>
              </div>
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm font-medium">{compatibility.missing_keywords.length} keywords missing</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">{compatibility.keyword_density}% keyword density</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
          <TabsTrigger value="suggestions">Suggestions ({(compatibility?.suggestions.length ?? 0)})</TabsTrigger>
          {detection?.detected && <TabsTrigger value="ats-tips">ATS Tips</TabsTrigger>}
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6 space-y-4">
          {/* Score Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Score Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Keyword Match', score: keywordMatch, icon: Search, weight: '45%' },
                { label: 'Section Structure', score: sectionScore, icon: Layout, weight: '30%' },
                { label: 'Format Compatibility', score: formatScore, icon: FileText, weight: '25%' },
              ].map(({ label, score, icon: Icon, weight }) => (
                <div key={label} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium">{label}</span>
                      <Badge variant="secondary" className="text-xs">{weight}</Badge>
                    </div>
                    <span className={cn(
                      'text-sm font-semibold',
                      score >= 70 ? 'text-green-600' : score >= 40 ? 'text-yellow-600' : 'text-red-600'
                    )}>{score}%</span>
                  </div>
                  <Progress value={score} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Detected ATS Candidates */}
          {detection && detection.candidates.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">ATS Detection Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {detection.candidates.slice(0, 5).map((candidate) => (
                  <div
                    key={candidate.ats_key}
                    className={cn(
                      'flex items-center justify-between rounded-lg border p-3',
                      candidate.ats_key === detection.ats_key
                        ? 'border-blue-200 bg-blue-50'
                        : 'border-gray-200'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'h-2 w-2 rounded-full',
                        candidate.ats_key === detection.ats_key ? 'bg-blue-500' : 'bg-gray-300'
                      )} />
                      <span className="font-medium text-sm">{candidate.ats_name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">
                        Matched: {candidate.matched_patterns.slice(0, 2).join(', ')}
                      </span>
                      <Badge variant={candidate.ats_key === detection.ats_key ? 'default' : 'secondary'}>
                        {candidate.confidence}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Keywords Tab */}
        <TabsContent value="keywords" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Keyword Analysis</span>
                <Badge variant="outline">
                  {compatibility?.found_keywords.length ?? 0}/{compatibility?.total_keywords ?? 0} found
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Found Keywords */}
              {compatibility && compatibility.found_keywords.length > 0 && (
                <div>
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-medium text-green-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Found Keywords ({compatibility.found_keywords.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {compatibility.found_keywords.map((kw, i) => (
                      <Badge key={i} variant="outline" className="border-green-200 bg-green-50 text-green-700">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Keywords */}
              {compatibility && compatibility.missing_keywords.length > 0 && (
                <div>
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-medium text-red-700">
                    <XCircle className="h-4 w-4" />
                    Missing Keywords ({compatibility.missing_keywords.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {compatibility.missing_keywords.map((kw, i) => (
                      <Badge key={i} variant="outline" className="border-red-200 bg-red-50 text-red-700">
                        + {kw}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {compatibility && compatibility.missing_keywords.length === 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-green-50 p-4 text-sm text-green-700">
                  <CheckCircle2 className="h-5 w-5" />
                  All keywords from the job description are present in your resume!
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Suggestions Tab */}
        <TabsContent value="suggestions" className="mt-6">
          <div className="space-y-3">
            {/* High Priority */}
            {highPrioritySuggestions.length > 0 && (
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-red-700">
                  <AlertTriangle className="h-4 w-4" />
                  High Priority
                </h4>
                {highPrioritySuggestions.map((suggestion, idx) => (
                  <SuggestionCard
                    key={idx}
                    suggestion={suggestion}
                    expanded={expandedSuggestion === idx}
                    onToggle={() => setExpandedSuggestion(expandedSuggestion === idx ? null : idx)}
                    onApply={() => onApplyFix?.(suggestion)}
                  />
                ))}
              </div>
            )}

            {/* Medium Priority */}
            {medPrioritySuggestions.length > 0 && (
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-yellow-700">
                  <Lightbulb className="h-4 w-4" />
                  Medium Priority
                </h4>
                {medPrioritySuggestions.map((suggestion, idx) => (
                  <SuggestionCard
                    key={idx}
                    suggestion={suggestion}
                    expanded={expandedSuggestion === idx + highPrioritySuggestions.length}
                    onToggle={() => setExpandedSuggestion(
                      expandedSuggestion === idx + highPrioritySuggestions.length
                        ? null
                        : idx + highPrioritySuggestions.length
                    )}
                    onApply={() => onApplyFix?.(suggestion)}
                  />
                ))}
              </div>
            )}

            {/* Low Priority */}
            {lowPrioritySuggestions.length > 0 && (
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-600">
                  <Lightbulb className="h-4 w-4" />
                  Optional Improvements
                </h4>
                {lowPrioritySuggestions.map((suggestion, idx) => (
                  <SuggestionCard
                    key={idx}
                    suggestion={suggestion}
                    expanded={expandedSuggestion === idx + highPrioritySuggestions.length + medPrioritySuggestions.length}
                    onToggle={() => setExpandedSuggestion(
                      expandedSuggestion === idx + highPrioritySuggestions.length + medPrioritySuggestions.length
                        ? null
                        : idx + highPrioritySuggestions.length + medPrioritySuggestions.length
                    )}
                    onApply={() => onApplyFix?.(suggestion)}
                  />
                ))}
              </div>
            )}

            {compatibility && compatibility.suggestions.length === 0 && (
              <Card>
                <CardContent className="flex items-center gap-3 py-8 text-center text-gray-500">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-green-500" />
                  <div>
                    <p className="font-medium text-green-700">Excellent!</p>
                    <p className="text-sm">No suggestions — your resume is well-optimized.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* ATS-Specific Tips Tab */}
        {detection?.detected && (
          <TabsContent value="ats-tips" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5" />
                  {detection.ats_name}-Specific Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {detection.tips.map((tip, idx) => (
                  <div key={idx} className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50/50 p-4">
                    <Zap className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
                    <span className="text-sm text-blue-900">{tip}</span>
                  </div>
                ))}

                {compatibility?.ats_specific_tips && compatibility.ats_specific_tips.length > 0 && (
                  <>
                    <div className="pt-2 text-xs font-medium text-gray-400 uppercase">Additional Recommendations</div>
                    {compatibility.ats_specific_tips.map((tip, idx) => (
                      <div key={`compat-${idx}`} className="flex items-start gap-3 rounded-lg border p-4">
                        <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                        <span className="text-sm text-gray-700">{tip}</span>
                      </div>
                    ))}
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}

function SuggestionCard({
  suggestion,
  expanded,
  onToggle,
  onApply,
}: {
  suggestion: any
  expanded: boolean
  onToggle: () => void
  onApply: () => void
}) {
  return (
    <div className="mb-3 rounded-lg border border-gray-200 bg-white">
      <div
        className="flex cursor-pointer items-center justify-between p-4"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <Badge variant={suggestion.priority === 'high' ? 'destructive' : suggestion.priority === 'medium' ? 'warning' : 'secondary'}>
            {suggestion.priority}
          </Badge>
          <div>
            <p className="font-medium text-sm">{suggestion.title}</p>
            <p className="text-xs text-gray-500">{suggestion.estimated_impact}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {suggestion.keywords_to_add && (
            <Badge variant="outline" className="text-xs">
              {suggestion.keywords_to_add.length} keywords
            </Badge>
          )}
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-gray-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-400" />
          )}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 px-4 py-3">
          <p className="mb-3 text-sm text-gray-600">{suggestion.description}</p>

          {suggestion.keywords_to_add && suggestion.keywords_to_add.length > 0 && (
            <div className="mb-3">
              <p className="mb-2 text-xs font-medium text-gray-500">Keywords to add:</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestion.keywords_to_add.map((kw: string, i: number) => (
                  <Badge key={i} variant="outline" className="text-xs border-dashed">
                    + {kw}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {suggestion.tips && suggestion.tips.length > 0 && (
            <div className="mb-3">
              <p className="mb-2 text-xs font-medium text-gray-500">Tips:</p>
              <ul className="space-y-1">
                {suggestion.tips.map((tip: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-gray-400" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {onApply && (
            <Button size="sm" variant="outline" className="gap-1.5" onClick={onApply}>
              <Zap className="h-3 w-3" />
              One-Click Fix
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
