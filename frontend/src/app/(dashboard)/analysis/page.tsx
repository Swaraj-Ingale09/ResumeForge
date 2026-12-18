'use client'

import * as React from 'react'
import { api } from '@/lib/api'
import { ATSReport } from '@/components/analysis/ats-report'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { SearchInput } from '@/components/ui/search-input'
import { Pagination } from '@/components/ui/pagination'
import {
  Search,
  FileText,
  Bot,
  Shield,
  Loader2,
  AlertCircle,
  Clock,
  BarChart3,
} from 'lucide-react'
import type { PaginatedResponse } from '@/types'

interface ATSDetection {
  detected: boolean
  ats_name: string | null
  ats_key: string | null
  confidence: number
  candidates: any[]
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
  suggestions: any[]
  ats_detected: boolean
  ats_name: string | null
  ats_key: string | null
  ats_specific_tips: string[]
}

interface AnalysisHistoryItem {
  id: string
  resume: string
  overall_score: number
  ats_score: number
  formatting_score: number
  content_score: number
  impact_score: number
  created_at: string
}

export default function AnalysisPage() {
  const [activeTab, setActiveTab] = React.useState('detect')
  const [jobDescription, setJobDescription] = React.useState('')
  const [resumeText, setResumeText] = React.useState('')
  const [detection, setDetection] = React.useState<ATSDetection | null>(null)
  const [compatibility, setCompatibility] = React.useState<ATSCompatibility | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // History state
  const [history, setHistory] = React.useState<AnalysisHistoryItem[]>([])
  const [historyLoading, setHistoryLoading] = React.useState(false)
  const [historySearch, setHistorySearch] = React.useState('')
  const [historyPage, setHistoryPage] = React.useState(1)
  const [historyTotal, setHistoryTotal] = React.useState(0)
  const historyPageSize = 10

  React.useEffect(() => {
    if (activeTab === 'history') {
      loadHistory()
    }
  }, [activeTab, historyPage, historySearch])

  async function loadHistory() {
    setHistoryLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', String(historyPage))
      if (historySearch) params.set('search', historySearch)
      const data = await api.get<PaginatedResponse<AnalysisHistoryItem>>(
        `/analysis/analyses/?${params.toString()}`
      )
      setHistory(data.results)
      setHistoryTotal(data.count)
    } catch {
      setHistory([])
    }
    setHistoryLoading(false)
  }

  const handleDetect = async () => {
    if (!jobDescription.trim()) return

    setLoading(true)
    setError(null)
    try {
      const result = await api.post<ATSDetection>('/analysis/ats/detect/', {
        job_description: jobDescription,
      })
      setDetection(result)
      setActiveTab('report')
    } catch (err: any) {
      setError(err.message || 'Failed to detect ATS')
    } finally {
      setLoading(false)
    }
  }

  const handleFullAnalysis = async () => {
    if (!jobDescription.trim() || !resumeText.trim()) return

    setLoading(true)
    setError(null)
    try {
      const result = await api.post<ATSCompatibility>('/analysis/ats/compatibility/', {
        resume_text: resumeText,
        job_description: jobDescription,
      })
      setCompatibility(result)
      if (!detection) {
        setDetection({
          detected: result.ats_detected,
          ats_name: result.ats_name,
          ats_key: result.ats_key,
          confidence: result.ats_detected ? 80 : 0,
          candidates: [],
          tips: result.ats_specific_tips || [],
        })
      }
      setActiveTab('report')
    } catch (err: any) {
      setError(err.message || 'Failed to analyze compatibility')
    } finally {
      setLoading(false)
    }
  }

  const handleApplyFix = (suggestion: any) => {
    if (suggestion.type === 'keywords' && suggestion.keywords_to_add) {
      const missing = suggestion.keywords_to_add.join(', ')
      alert(
        `Add these keywords to your resume:\n\n${missing}\n\nTip: Incorporate them naturally into your experience and skills sections.`
      )
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">ATS Detection</h1>
        <p className="mt-1 text-gray-500">
          Detect which ATS a company uses and optimize your resume to pass through.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="detect">Detection</TabsTrigger>
          <TabsTrigger value="full">Full Analysis</TabsTrigger>
          {detection && <TabsTrigger value="report">Report</TabsTrigger>}
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        {/* Detection Tab */}
        <TabsContent value="detect" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5" />
                ATS Detection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Paste a job description below to detect which Applicant Tracking System the company uses.
              </p>
              <Textarea
                placeholder="Paste the full job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="min-h-[200px]"
              />
              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}
              <Button
                onClick={handleDetect}
                disabled={!jobDescription.trim() || loading}
                className="gap-2"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                Detect ATS
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Full Analysis Tab */}
        <TabsContent value="full" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Full ATS Compatibility Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Paste both your resume text and the job description for a complete ATS compatibility report.
              </p>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Your Resume Text</label>
                <Textarea
                  placeholder="Paste your resume text here (or the raw text from your PDF)..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="min-h-[180px]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Job Description</label>
                <Textarea
                  placeholder="Paste the job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="min-h-[180px]"
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}
              <Button
                onClick={handleFullAnalysis}
                disabled={!jobDescription.trim() || !resumeText.trim() || loading}
                className="gap-2"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4" />
                )}
                Analyze Compatibility
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Report Tab */}
        <TabsContent value="report" className="mt-6">
          <ATSReport
            detection={detection}
            compatibility={compatibility}
            onApplyFix={handleApplyFix}
          />
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="mt-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <SearchInput
                value={historySearch}
                onChange={(v) => { setHistorySearch(v); setHistoryPage(1) }}
                placeholder="Search analyses..."
                className="max-w-sm"
              />
              <Badge variant="secondary">{historyTotal} analyses</Badge>
            </div>

            {historyLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/40 mb-4">
                  <BarChart3 className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-1">
                  {historySearch ? 'No results found' : 'No analyses yet'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {historySearch
                    ? `No analyses match "${historySearch}".`
                    : 'Run an analysis to see results here.'}
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {history.map((item) => (
                    <Card key={item.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted/40">
                              <FileText className="h-5 w-5 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">Analysis #{item.id.slice(0, 8)}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {new Date(item.created_at).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant={item.overall_score >= 80 ? 'default' : item.overall_score >= 60 ? 'secondary' : 'outline'}>
                              {item.overall_score}%
                            </Badge>
                            <div className="text-right text-xs text-muted-foreground">
                              <div>ATS: {item.ats_score}</div>
                              <div>Format: {item.formatting_score}</div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <Pagination
                  currentPage={historyPage}
                  totalCount={historyTotal}
                  pageSize={historyPageSize}
                  onPageChange={setHistoryPage}
                />
              </>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
