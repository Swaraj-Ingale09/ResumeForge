'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Target, FileText, Loader2, Sparkles, CheckCircle2, AlertTriangle,
  TrendingUp, ArrowRight, Zap, Shield, Eye, EyeOff, ChevronDown,
  ChevronUp, Copy, Download, RotateCcw, BarChart3
} from 'lucide-react'
import { tailoringApi } from '@/lib/tailoring-api'
import type { TailoringResult, Transformation, KeywordAnalysis } from '@/lib/tailoring-api'
import type { Resume } from '@/types'

// ─── Helper Components ─────────────────────────────────────────────────────

function ConfidenceBadge({ score }: { score: number }) {
  const color =
    score >= 0.85 ? 'bg-green-100 text-green-700 border-green-300' :
    score >= 0.7 ? 'bg-yellow-100 text-yellow-700 border-yellow-300' :
    score >= 0.5 ? 'bg-orange-100 text-orange-700 border-orange-300' :
    'bg-red-100 text-red-700 border-red-300'

  return (
    <Badge variant="outline" className={`${color} gap-1`}>
      <Shield className="h-3 w-3" />
      {Math.round(score * 100)}% confidence
    </Badge>
  )
}

function ValidationBadge({ status }: { status: string }) {
  const config = {
    passed: { icon: CheckCircle2, color: 'bg-green-100 text-green-700', label: 'All Facts Verified' },
    passed_with_warnings: { icon: AlertTriangle, color: 'bg-yellow-100 text-yellow-700', label: 'Verified with Warnings' },
    failed: { icon: AlertTriangle, color: 'bg-red-100 text-red-700', label: 'Validation Failed' },
    partial: { icon: AlertTriangle, color: 'bg-orange-100 text-orange-700', label: 'Partial Optimization' },
  }[status] || { icon: AlertTriangle, color: 'bg-gray-100 text-gray-700', label: status }

  const Icon = config.icon
  return (
    <Badge variant="outline" className={`${config.color} gap-1`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  )
}

function ScoreGauge({ before, after, label }: { before: number; after: number; label: string }) {
  const delta = after - before
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className={`font-bold ${delta > 0 ? 'text-green-600' : delta < 0 ? 'text-red-600' : 'text-gray-600'}`}>
          {before} → {after}
          {delta > 0 && <span className="ml-1 text-xs">+{delta}</span>}
          {delta < 0 && <span className="ml-1 text-xs">{delta}</span>}
        </span>
      </div>
      <div className="relative h-2 rounded-full bg-gray-200 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-gray-400 rounded-full"
          style={{ width: `${before}%` }}
        />
        <div
          className="absolute inset-y-0 left-0 bg-primary rounded-full transition-all duration-500"
          style={{ width: `${after}%` }}
        />
      </div>
    </div>
  )
}

function TransformationCard({ transformation, index }: { transformation: Transformation; index: number }) {
  const [expanded, setExpanded] = React.useState(false)

  const typeConfig: Record<string, { label: string; color: string }> = {
    star_rewrite: { label: 'STAR Rewrite', color: 'bg-blue-100 text-blue-700' },
    keyword_addition: { label: 'Keyword Added', color: 'bg-purple-100 text-purple-700' },
    metric_enhancement: { label: 'Metrics Enhanced', color: 'bg-green-100 text-green-700' },
    verb_upgrade: { label: 'Verb Upgraded', color: 'bg-orange-100 text-orange-700' },
    summary_tailor: { label: 'Summary Tailored', color: 'bg-cyan-100 text-cyan-700' },
    skills_reorder: { label: 'Skills Reordered', color: 'bg-pink-100 text-pink-700' },
    general: { label: 'Optimized', color: 'bg-gray-100 text-gray-700' },
  }

  const config = typeConfig[transformation.transformation_type] || typeConfig.general

  return (
    <div className="rounded-lg border p-3 space-y-2 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="text-xs">{transformation.section}</Badge>
          <Badge className={`text-xs ${config.color}`}>{config.label}</Badge>
          {transformation.keywords_added.length > 0 && (
            <span className="text-xs text-muted-foreground">
              +{transformation.keywords_added.length} keywords
            </span>
          )}
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-muted-foreground hover:text-foreground"
        >
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      <div className="grid gap-2 text-sm md:grid-cols-2">
        <div className="rounded bg-red-50 p-2">
          <span className="text-xs font-medium text-red-600">Before:</span>
          <p className="text-red-800 mt-1">{transformation.original || '(empty)'}</p>
        </div>
        <div className="rounded bg-green-50 p-2">
          <span className="text-xs font-medium text-green-600">After:</span>
          <p className="text-green-800 mt-1">{transformation.optimized}</p>
        </div>
      </div>

      {expanded && (
        <div className="space-y-2 text-sm text-muted-foreground">
          <p><strong>Reason:</strong> {transformation.reason}</p>
          {transformation.keywords_added.length > 0 && (
            <p><strong>Keywords Added:</strong> {transformation.keywords_added.join(', ')}</p>
          )}
          <p>
            <strong>Factual Accuracy:</strong>{' '}
            <span className={
              transformation.factual_accuracy === 'verified' ? 'text-green-600' :
              transformation.factual_accuracy === 'enhanced' ? 'text-blue-600' :
              'text-yellow-600'
            }>
              {transformation.factual_accuracy}
            </span>
          </p>
          <p><strong>Confidence:</strong> {Math.round(transformation.confidence * 100)}%</p>
        </div>
      )}
    </div>
  )
}

function KeywordAnalysisPanel({ analysis }: { analysis: KeywordAnalysis }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <Zap className="h-4 w-4" />
          Keyword Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="text-center">
            <p className="text-2xl font-bold">{analysis.total_jd_keywords}</p>
            <p className="text-xs text-muted-foreground">Total JD Keywords</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{analysis.matched_before}</p>
            <p className="text-xs text-muted-foreground">Matched Before</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{analysis.matched_after}</p>
            <p className="text-xs text-muted-foreground">Matched After</p>
          </div>
        </div>

        {analysis.strategic_additions.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">Strategically Added:</p>
            <div className="flex flex-wrap gap-1">
              {analysis.strategic_additions.map((kw) => (
                <Badge key={kw} variant="secondary" className="text-xs bg-green-100 text-green-700">
                  {kw}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {analysis.critical_missing.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">Critical Missing:</p>
            <div className="flex flex-wrap gap-1">
              {analysis.critical_missing.map((kw) => (
                <Badge key={kw} variant="secondary" className="text-xs bg-red-100 text-red-700">
                  {kw}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────

interface ResumeTailorProps {
  resume: Resume
  onApplyOptimized?: (optimized: Resume) => void
}

export function ResumeTailor({ resume, onApplyOptimized }: ResumeTailorProps) {
  const [jobDescription, setJobDescription] = React.useState('')
  const [targetRole, setTargetRole] = React.useState('')
  const [targetCompany, setTargetCompany] = React.useState('')
  const [result, setResult] = React.useState<TailoringResult | null>(null)
  const [isTailoring, setIsTailoring] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [activeTab, setActiveTab] = React.useState('input')
  const [showOriginal, setShowOriginal] = React.useState(false)

  const handleTailor = async () => {
    if (!jobDescription.trim()) {
      setError('Job description is required')
      return
    }

    setIsTailoring(true)
    setError(null)

    try {
      const response = await tailoringApi.tailorResume({
        resume_data: resume,
        job_description: jobDescription,
        target_role: targetRole,
        target_company: targetCompany,
      })
      setResult(response)
      setActiveTab('results')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Tailoring failed'
      setError(msg)
    } finally {
      setIsTailoring(false)
    }
  }

  const handleApply = () => {
    if (result?.optimized_resume && onApplyOptimized) {
      onApplyOptimized(result.optimized_resume)
    }
  }

  const handleCopyOptimized = () => {
    if (result?.optimized_resume) {
      navigator.clipboard.writeText(JSON.stringify(result.optimized_resume, null, 2))
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 flex items-center justify-between">
          <p className="text-sm text-red-700">{error}</p>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
            ×
          </button>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="input" className="gap-2">
            <Target className="h-4 w-4" />
            Input
          </TabsTrigger>
          <TabsTrigger value="results" className="gap-2" disabled={!result}>
            <BarChart3 className="h-4 w-4" />
            Results
          </TabsTrigger>
        </TabsList>

        {/* INPUT TAB */}
        <TabsContent value="input" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Job Description
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Target Role</label>
                  <Input
                    placeholder="e.g. Senior Frontend Engineer"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Target Company</label>
                  <Input
                    placeholder="e.g. Google, Stripe, Vercel"
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Job Description *</label>
                <Textarea
                  placeholder="Paste the full job description here...&#10;&#10;The engine will extract keywords, optimize your resume content, and rewrite bullets using STAR methodology."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={8}
                  className="font-mono text-sm"
                />
                {jobDescription && (
                  <p className="text-xs text-muted-foreground">
                    {jobDescription.split(/\s+/).length} words • {jobDescription.length} characters
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Eye className="h-4 w-4" />
                Current Resume Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border bg-muted/50 p-4 text-sm space-y-2 max-h-48 overflow-y-auto">
                <p><strong>{resume.personal_info?.first_name} {resume.personal_info?.last_name}</strong></p>
                <p className="text-muted-foreground">{resume.personal_info?.professional_title}</p>
                {resume.summary && <p className="text-xs line-clamp-2">{resume.summary}</p>}
                <p className="text-xs text-muted-foreground">
                  {resume.experience?.length || 0} experiences • {resume.skills?.length || 0} skills
                </p>
              </div>
            </CardContent>
          </Card>

          <Button
            onClick={handleTailor}
            disabled={isTailoring || !jobDescription.trim()}
            className="w-full gap-2"
            size="lg"
          >
            {isTailoring ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                AI Tailoring Resume...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Tailor Resume for This Job
              </>
            )}
          </Button>
        </TabsContent>

        {/* RESULTS TAB */}
        <TabsContent value="results" className="space-y-6">
          {result && (
            <>
              {/* Score Overview */}
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-lg font-bold">Tailoring Complete</h3>
                    <div className="flex items-center gap-2">
                      <ConfidenceBadge score={result.confidence_score} />
                      <ValidationBadge status={result.validation_status} />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <ScoreGauge
                      before={result.ats_score_before}
                      after={result.ats_score_after}
                      label="ATS Score"
                    />
                    <ScoreGauge
                      before={result.keyword_coverage_before}
                      after={result.keyword_coverage_after}
                      label="Keyword Coverage"
                    />
                  </div>

                  <p className="text-sm text-muted-foreground">{result.validation_notes}</p>
                  <p className="text-xs text-muted-foreground">
                    Processed in {(result.processing_time_ms / 1000).toFixed(1)}s •
                    {result.transformations.length} transformations applied
                  </p>
                </CardContent>
              </Card>

              {/* Keyword Analysis */}
              <KeywordAnalysisPanel analysis={result.keyword_analysis} />

              {/* Actions */}
              <div className="flex gap-2 flex-wrap">
                {onApplyOptimized && (
                  <Button onClick={handleApply} className="gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Apply Optimized Resume
                  </Button>
                )}
                <Button variant="outline" onClick={handleCopyOptimized} className="gap-2">
                  <Copy className="h-4 w-4" />
                  Copy JSON
                </Button>
                <Button variant="outline" onClick={() => setActiveTab('input')} className="gap-2">
                  <RotateCcw className="h-4 w-4" />
                  New Tailoring
                </Button>
              </div>

              {/* Transformations */}
              {result.transformations.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Sparkles className="h-4 w-4" />
                      Transformations ({result.transformations.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {result.transformations.map((t, i) => (
                      <TransformationCard key={i} transformation={t} index={i} />
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Optimized Resume Preview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Optimized Resume
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowOriginal(!showOriginal)}
                    >
                      {showOriginal ? <EyeOff className="h-4 w-4 mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
                      {showOriginal ? 'Show Optimized' : 'Show Original'}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border bg-muted/50 p-4 text-sm space-y-3 max-h-96 overflow-y-auto">
                    {showOriginal ? (
                      <>
                        <p className="text-xs font-medium text-muted-foreground mb-2">ORIGINAL</p>
                        <p><strong>{resume.personal_info?.first_name} {resume.personal_info?.last_name}</strong></p>
                        <p className="text-muted-foreground">{resume.summary}</p>
                        {resume.experience?.map((exp, i) => (
                          <div key={i} className="mt-2">
                            <p className="font-medium">{exp.position} at {exp.company}</p>
                            {exp.highlights?.map((h, j) => (
                              <p key={j} className="text-xs ml-4">• {h}</p>
                            ))}
                          </div>
                        ))}
                      </>
                    ) : (
                      <>
                        <p className="text-xs font-medium text-muted-foreground mb-2">OPTIMIZED</p>
                        <p><strong>{result.optimized_resume.personal_info?.first_name} {result.optimized_resume.personal_info?.last_name}</strong></p>
                        <p className="text-muted-foreground">{result.optimized_resume.summary}</p>
                        {result.optimized_resume.experience?.map((exp, i) => (
                          <div key={i} className="mt-2">
                            <p className="font-medium">{exp.position} at {exp.company}</p>
                            {exp.highlights?.map((h, j) => (
                              <p key={j} className="text-xs ml-4">• {h}</p>
                            ))}
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
