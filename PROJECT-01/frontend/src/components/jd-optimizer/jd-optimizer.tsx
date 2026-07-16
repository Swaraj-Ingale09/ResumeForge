'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { KeywordAnalyzer } from './keyword-analyzer'
import { ResumeOptimizer } from './resume-optimizer'
import { AiLoading } from '@/components/ai/ai-loading'
import { Link, FileText, Sparkles, Search, Globe, AlertTriangle, RotateCcw } from 'lucide-react'

interface Keyword {
  keyword: string
  found: boolean
  importance: 'high' | 'medium' | 'low'
  category?: string
}

interface Change {
  id: string
  section: string
  type: 'add' | 'modify' | 'remove'
  before: string
  after: string
}

interface AnalysisResult {
  keywords: Keyword[]
  matchPercentage: number
  currentScore: number
  optimizedScore: number
  changes: Change[]
}

interface ResumeOption {
  id: string
  title: string
}

interface JdOptimizerProps {
  resumeId?: string
  resumes?: ResumeOption[]
  onResumeSelect?: (id: string) => void
  className?: string
}

export function JdOptimizer({
  resumeId,
  resumes = [],
  onResumeSelect,
  className,
}: JdOptimizerProps) {
  const [inputMode, setInputMode] = React.useState<'paste' | 'url'>('paste')
  const [jobDescription, setJobDescription] = React.useState('')
  const [jobUrl, setJobUrl] = React.useState('')
  const [selectedResumeId, setSelectedResumeId] = React.useState(resumeId || '')
  const [isAnalyzing, setIsAnalyzing] = React.useState(false)
  const [isOptimizing, setIsOptimizing] = React.useState(false)
  const [analysis, setAnalysis] = React.useState<AnalysisResult | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [acceptedChanges, setAcceptedChanges] = React.useState<Set<string>>(new Set())

  const handleParseAndAnalyze = async () => {
    if (!selectedResumeId || (!jobDescription && !jobUrl)) return

    setIsAnalyzing(true)
    setError(null)

    try {
      const result = await api.postWithRetry<AnalysisResult>('/analysis/analyses/analyze/', {
        resume_id: selectedResumeId,
        job_description: inputMode === 'paste' ? jobDescription : undefined,
      })
      setAnalysis(result)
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

  const handleOptimize = async () => {
    if (!analysis) return

    setIsOptimizing(true)
    try {
      const result = await api.postWithRetry<AnalysisResult>('/analysis/analyses/analyze/', {
        resume_id: selectedResumeId,
        job_description: inputMode === 'paste' ? jobDescription : undefined,
      })
      setAnalysis(result)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Optimization failed'
      if (msg.includes('429') || msg.includes('rate limit')) {
        setError('Rate limit exceeded. Please wait a moment and try again.')
      } else {
        setError(msg)
      }
    } finally {
      setIsOptimizing(false)
    }
  }

  const [rejectedChanges, setRejectedChanges] = React.useState<Set<string>>(new Set())

  const handleAddKeyword = async (keyword: string) => {
    if (!selectedResumeId) return
    try {
      await api.post(`/resumes/${selectedResumeId}/sections/`, {
        section_type: 'skills',
        title: 'Skills',
        content: keyword,
        order: 5,
        is_visible: true,
      })
    } catch {
      // Keyword may already exist or section may fail - silently handle
    }
  }

  const handleAcceptChange = (id: string) => {
    setAcceptedChanges((prev) => new Set([...prev, id]))
  }

  const handleRejectChange = (id: string) => {
    setRejectedChanges((prev) => new Set([...prev, id]))
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Input Section */}
      <Card>
        <CardHeader>
          <CardTitle>Job Description Optimizer</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Resume Selection */}
          {resumes.length > 0 && (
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
          )}

          {/* Input Mode Toggle */}
          <div className="flex gap-1 rounded-full bg-gray-100 p-1 w-fit">
            <button
              onClick={() => setInputMode('paste')}
              className={cn(
                'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all',
                inputMode === 'paste'
                  ? 'bg-black text-white'
                  : 'text-gray-600 hover:text-black'
              )}
            >
              <FileText className="h-3.5 w-3.5" />
              Paste Text
            </button>
            <button
              onClick={() => setInputMode('url')}
              className={cn(
                'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all',
                inputMode === 'url'
                  ? 'bg-black text-white'
                  : 'text-gray-600 hover:text-black'
              )}
            >
              <Globe className="h-3.5 w-3.5" />
              From URL
            </button>
          </div>

          {/* Input Field */}
          {inputMode === 'paste' ? (
            <Textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              rows={8}
            />
          ) : (
            <div className="space-y-2">
              <Input
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
                placeholder="https://linkedin.com/jobs/..."
                type="url"
              />
              <p className="text-xs text-gray-500">
                Enter the URL of the job posting to automatically extract details
              </p>
            </div>
          )}

          {/* Parse Button */}
          <Button
            onClick={handleParseAndAnalyze}
            disabled={isAnalyzing || (!jobDescription && !jobUrl) || !selectedResumeId}
            className="gap-2"
          >
            {isAnalyzing ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Parsing...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Parse & Analyze
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Loading */}
      {isAnalyzing && (
        <Card>
          <CardContent className="p-8">
            <AiLoading message="Analyzing job description..." onCancel={() => setIsAnalyzing(false)} />
          </CardContent>
        </Card>
      )}

      {/* Error */}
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
                  onClick={handleParseAndAnalyze}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results - Split View */}
      {analysis && !isAnalyzing && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: Keyword Analysis */}
          <KeywordAnalyzer
            keywords={analysis.keywords}
            matchPercentage={analysis.matchPercentage}
            onAddKeyword={handleAddKeyword}
            onAddAll={() => analysis.keywords.filter(k => !k.found).forEach(k => handleAddKeyword(k.keyword))}
          />

          {/* Right: Resume Optimizer */}
          <ResumeOptimizer
            currentScore={analysis.currentScore}
            optimizedScore={analysis.optimizedScore}
            changes={analysis.changes}
            onOptimize={handleOptimize}
            onAcceptChange={handleAcceptChange}
            onRejectChange={handleRejectChange}
            isOptimizing={isOptimizing}
          />
        </div>
      )}
    </div>
  )
}
