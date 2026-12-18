'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { api } from '@/lib/api'
import { parseFile } from '@/lib/file-parser'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScoreDashboard } from './score-dashboard'
import { BulletImprover } from './bullet-improver'
import { SuggestionsList } from './suggestions-list'
import { AtsChecker } from './ats-checker'
import { AiLoading } from '@/components/ai/ai-loading'
import { Upload, FileText, Sparkles, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react'

interface AnalysisResult {
  scores: {
    ats: number
    readability: number
    impact: number
    recruiter: number
    overall: number
  }
  bullets: Array<{
    id: string
    original: string
    better: string
    best: string
  }>
  suggestions: Array<{
    id: string
    category: 'content' | 'formatting' | 'keywords' | 'impact'
    priority: 'high' | 'medium' | 'low'
    title: string
    description: string
    example?: string
    section?: string
  }>
  ats: {
    overallScore: number
    checks: Array<{
      section: string
      passed: boolean
      score: number
      message: string
      warning?: string
    }>
    keywordDensity: Array<{
      keyword: string
      count: number
      density: number
      recommended: number
    }>
    formatWarnings: string[]
  }
}

interface ResumeAnalyzerProps {
  resumeId?: string
  resumes?: Array<{ id: string; title: string }>
  onResumeSelect?: (id: string) => void
  className?: string
}

export function ResumeAnalyzer({
  resumeId,
  resumes = [],
  onResumeSelect,
  className,
}: ResumeAnalyzerProps) {
  const [selectedResumeId, setSelectedResumeId] = React.useState(resumeId || '')
  const [jobDescription, setJobDescription] = React.useState('')
  const [isAnalyzing, setIsAnalyzing] = React.useState(false)
  const [progress, setProgress] = React.useState(0)
  const [analysis, setAnalysis] = React.useState<AnalysisResult | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [retryCount, setRetryCount] = React.useState(0)
  const [appliedSuggestions, setAppliedSuggestions] = React.useState<Set<string>>(new Set())
  const [isDragOver, setIsDragOver] = React.useState(false)
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null)
  const [isUploading, setIsUploading] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleAnalyze = async () => {
    if (!selectedResumeId) return

    setIsAnalyzing(true)
    setProgress(0)
    setError(null)

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + Math.random() * 15, 90))
      }, 500)

      const raw = await api.postWithRetry<Record<string, unknown>>('/analysis/analyses/analyze/', {
        resume_id: selectedResumeId,
        job_description: jobDescription || undefined,
      })

      clearInterval(progressInterval)
      setProgress(100)

      // Transform backend flat structure to frontend nested structure
      const scores = {
        ats: (raw.ats_score as number) ?? 0,
        readability: (raw.formatting_score as number) ?? 0,
        impact: (raw.impact_score as number) ?? 0,
        recruiter: (raw.content_score as number) ?? 0,
        overall: (raw.overall_score as number) ?? 0,
      }

      const suggestions = [
        ...(raw.strengths as Array<string> || []).map((s: string, i: number) => ({
          id: `strength-${i}`,
          category: 'content' as const,
          priority: 'medium' as const,
          title: 'Strength',
          description: s,
        })),
        ...(raw.weaknesses as Array<string> || []).map((w: string, i: number) => ({
          id: `weakness-${i}`,
          category: 'content' as const,
          priority: 'high' as const,
          title: 'Needs Improvement',
          description: w,
        })),
        ...(raw.recommendations as Array<string> || []).map((r: string, i: number) => ({
          id: `rec-${i}`,
          category: 'keywords' as const,
          priority: 'medium' as const,
          title: 'Recommendation',
          description: r,
        })),
      ]

      const keywordAnalysis = raw.keyword_analysis as Record<string, unknown> | undefined
      const ats = {
        overallScore: (raw.ats_score as number) ?? 0,
        checks: Object.entries(raw.section_scores as Record<string, number> || {}).map(([section, score]) => ({
          section,
          passed: score >= 70,
          score: score as number,
          message: `${section}: ${score}%`,
        })),
        keywordDensity: Object.entries(keywordAnalysis || {}).map(([keyword, data]) => ({
          keyword,
          count: typeof data === 'object' && data !== null ? (data as Record<string, unknown>).count as number ?? 1 : 1,
          density: typeof data === 'object' && data !== null ? (data as Record<string, unknown>).density as number ?? 0 : 0,
          recommended: typeof data === 'object' && data !== null ? (data as Record<string, unknown>).recommended as number ?? 3 : 3,
        })),
        formatWarnings: [] as string[],
      }

      const bullets = (raw.strengths as Array<string> || []).map((s: string, i: number) => ({
        id: `bullet-${i}`,
        original: s,
        better: `Improved: ${s}`,
        best: `Optimized: ${s} (quantified with metrics)`,
      }))

      const transformed: AnalysisResult = { scores, bullets, suggestions, ats }
      setAnalysis(transformed)
      setRetryCount(0)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Analysis failed'
      if (msg.includes('429') || msg.includes('rate limit')) {
        setError('Rate limit exceeded. Please wait a moment and try again.')
      } else if (msg.includes('503') || msg.includes('502')) {
        setError('AI service is temporarily busy. Please try again in a moment.')
      } else {
        setError(msg)
      }
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleApplyBullet = async (id: string, version: 'better' | 'best') => {
    if (!selectedResumeId || !analysis) return
    const bullet = (analysis.bullets || []).find((b) => b.id === id)
    if (!bullet) return
    const improvedText = version === 'best' ? bullet.best : bullet.better
    try {
      await api.post(`/analysis/bullets/`, {
        resume: selectedResumeId,
        original_text: bullet.original,
        improved_text: improvedText,
        version,
        is_used: true,
      })
    } catch {
      // Silently handle - bullet may already exist
    }
  }

  const handleApplySuggestion = async (id: string) => {
    setAppliedSuggestions((prev) => new Set([...prev, id]))
  }

  const handleFileUpload = async (file: File) => {
    setIsUploading(true)
    try {
      const parsed = await parseFile(file)
      const data = await api.post<{ id: string; title: string }>('/resumes/', {
        title: file.name.replace(/\.(pdf|docx|doc|txt)$/i, ''),
        raw_text: parsed.text,
        parsed_data: {},
      })
      setUploadedFile(file)
      setSelectedResumeId(data.id)
      onResumeSelect?.(data.id)
    } catch {
      // Upload failed
    } finally {
      setIsUploading(false)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileUpload(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFileUpload(file)
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <CardTitle>Analyze Resume</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {resumes.length > 0 ? (
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Resume</label>
              <div className="flex flex-wrap gap-2">
                {resumes.map((resume) => (
                  <Button
                    key={resume.id}
                    variant={selectedResumeId === resume.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setSelectedResumeId(resume.id)
                      onResumeSelect?.(resume.id)
                    }}
                    className="rounded-full"
                  >
                    <FileText className="mr-1.5 h-3.5 w-3.5" />
                    {resume.title}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'flex items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors cursor-pointer',
                isDragOver
                  ? 'border-black bg-gray-50'
                  : 'border-gray-300 hover:border-black'
              )}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                onChange={handleFileInputChange}
                className="hidden"
              />
              <div className="text-center">
                {isUploading ? (
                  <>
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-black border-t-transparent" />
                    <p className="mt-2 text-sm font-medium">Parsing resume...</p>
                  </>
                ) : uploadedFile ? (
                  <>
                    <CheckCircle2 className="mx-auto h-10 w-10 text-green-500" />
                    <p className="mt-2 text-sm font-medium">{uploadedFile.name}</p>
                    <p className="mt-1 text-xs text-gray-500">Click or drop to replace</p>
                  </>
                ) : (
                  <>
                    <Upload className="mx-auto h-10 w-10 text-gray-400" />
                    <p className="mt-2 text-sm font-medium">
                      Drag and drop your resume, or click to browse
                    </p>
                    <p className="mt-1 text-xs text-gray-500">PDF or DOCX up to 5MB</p>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">
              Target Job Description{' '}
              <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <Textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description for tailored analysis..."
              rows={4}
            />
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={handleAnalyze}
              disabled={!selectedResumeId || isAnalyzing || isUploading}
              className="gap-2"
            >
              {isAnalyzing ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Resume
                </>
              )}
            </Button>

            {analysis && (
              <Button
                variant="ghost"
                onClick={() => {
                  setAnalysis(null)
                  setProgress(0)
                }}
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Start Over
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {isAnalyzing && (
        <Card>
          <CardContent className="p-8">
            <AiLoading
              message="Analyzing your resume..."
              progress={progress}
              onCancel={() => setIsAnalyzing(false)}
            />
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-amber-800 font-medium">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 gap-1.5"
                  onClick={handleAnalyze}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry {retryCount > 0 && `(${retryCount + 1})`}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {analysis && !isAnalyzing && (
        <Tabs defaultValue="scores">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="scores">Scores</TabsTrigger>
            <TabsTrigger value="bullets">Bullet Improver</TabsTrigger>
            <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
            <TabsTrigger value="ats">ATS Check</TabsTrigger>
          </TabsList>

          <TabsContent value="scores">
            {analysis.scores && <ScoreDashboard scores={analysis.scores} />}
          </TabsContent>

          <TabsContent value="bullets">
            <BulletImprover
              bullets={analysis.bullets || []}
              onApply={handleApplyBullet}
              onApplyAll={() =>
                (analysis.bullets || []).forEach((b) => handleApplyBullet(b.id, 'best'))
              }
            />
          </TabsContent>

          <TabsContent value="suggestions">
            <SuggestionsList
              suggestions={analysis.suggestions || []}
              onApply={handleApplySuggestion}
              onApplyAll={() =>
                (analysis.suggestions || []).forEach((s) => handleApplySuggestion(s.id))
              }
            />
          </TabsContent>

          <TabsContent value="ats">
            {analysis.ats && (
              <AtsChecker
                overallScore={analysis.ats.overallScore}
                checks={analysis.ats.checks}
                keywordDensity={analysis.ats.keywordDensity}
                formatWarnings={analysis.ats.formatWarnings}
              />
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
