'use client'
import React, { useState, useCallback } from 'react'
import { useResumeStore } from '@/stores/resume-store'
import {
  matchResumeToJD,
  autoTailorResume,
  type JDMatchResult,
} from '@/lib/jd-matcher'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Target,
  Sparkles,
  Check,
  X,
  AlertTriangle,
  ArrowRight,
  Zap,
  Brain,
  BarChart3,
  Copy,
  Loader2,
  Briefcase,
  TrendingUp,
} from 'lucide-react'

export function JDMatcherPanel() {
  const { currentResume, setCurrentResume } = useResumeStore()
  const [jobDescription, setJobDescription] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<JDMatchResult | null>(null)
  const [tailored, setTailored] = useState(false)
  const [scoreBefore, setScoreBefore] = useState(0)
  const [scoreAfter, setScoreAfter] = useState(0)

  const handleAnalyze = useCallback(() => {
    if (!currentResume || !jobDescription.trim()) return
    setIsAnalyzing(true)
    setTailored(false)
    setTimeout(() => {
      const matchResult = matchResumeToJD(currentResume, jobDescription)
      setResult(matchResult)
      setScoreBefore(matchResult.overallScore)
      setIsAnalyzing(false)
    }, 500)
  }, [currentResume, jobDescription])

  const handleAutoTailor = useCallback(() => {
    if (!currentResume || !jobDescription.trim()) return
    setIsAnalyzing(true)
    setTimeout(() => {
      const { tailoredResume, changes, scoreImprovement } = autoTailorResume(
        currentResume,
        jobDescription
      )
      setCurrentResume(tailoredResume)
      setScoreBefore(scoreImprovement.before)
      setScoreAfter(scoreImprovement.after)
      const matchResult = matchResumeToJD(tailoredResume, jobDescription)
      setResult(matchResult)
      setTailored(true)
      setIsAnalyzing(false)
    }, 800)
  }, [currentResume, jobDescription, setCurrentResume])

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#16a34a'
    if (score >= 60) return '#ea580c'
    return '#dc2626'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match'
    if (score >= 60) return 'Good Match'
    if (score >= 40) return 'Fair Match'
    return 'Needs Improvement'
  }

  const getImportanceBadge = (importance: string) => {
    switch (importance) {
      case 'critical':
        return <Badge className="bg-red-100 text-red-700 border-red-200 text-[10px] px-1.5 py-0">Critical</Badge>
      case 'important':
        return <Badge className="bg-orange-100 text-orange-700 border-orange-200 text-[10px] px-1.5 py-0">Important</Badge>
      case 'nice-to-have':
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-[10px] px-1.5 py-0">Nice to Have</Badge>
      default:
        return null
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'skill': return <Zap className="h-3 w-3" />
      case 'tool': return <Brain className="h-3 w-3" />
      case 'framework': return <BarChart3 className="h-3 w-3" />
      case 'certification': return <TrendingUp className="h-3 w-3" />
      default: return <Target className="h-3 w-3" />
    }
  }

  return (
    <div className="space-y-4">
      {/* JD Input */}
      <div>
        <label className="text-sm font-medium flex items-center gap-1.5 mb-1.5">
          <Briefcase className="h-3.5 w-3.5" />
          Job Description
        </label>
        <Textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here..."
          className="min-h-[140px] text-sm"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button
          onClick={handleAnalyze}
          disabled={!jobDescription.trim() || !currentResume || isAnalyzing}
          className="flex-1 gap-2"
          size="sm"
        >
          {isAnalyzing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Target className="h-3.5 w-3.5" />
          )}
          Analyze Match
        </Button>
        <Button
          onClick={handleAutoTailor}
          disabled={!jobDescription.trim() || !currentResume || isAnalyzing}
          variant="default"
          className="flex-1 gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
          size="sm"
        >
          {isAnalyzing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          Auto-Tailor Resume
        </Button>
      </div>

      {/* Tailored Banner */}
      {tailored && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-green-600" />
            <p className="text-sm font-medium text-green-800">Resume tailored successfully!</p>
          </div>
          <p className="text-xs text-green-700 mt-1">
            Score improved from {scoreBefore} to {scoreAfter} (+{scoreAfter - scoreBefore} points)
          </p>
        </div>
      )}

      {/* Results */}
      {result && (
        <>
          {/* Score Circle */}
          <div className="text-center">
            <div className="relative inline-flex items-center justify-center">
              <svg className="h-24 w-24" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r="45" fill="none"
                  stroke={getScoreColor(result.overallScore)}
                  strokeWidth="8"
                  strokeDasharray={`${result.overallScore * 2.83} 283`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <div className="absolute text-center">
                <div className="text-2xl font-bold">{result.overallScore}</div>
                <div className="text-xs text-gray-500">/ 100</div>
              </div>
            </div>
            <p className="mt-2 text-sm font-medium">{getScoreLabel(result.overallScore)}</p>
            <div className="flex items-center justify-center gap-3 mt-1 text-xs text-gray-500">
              <span>ATS: {result.atsCompatibility}%</span>
              <span>Keywords: {result.keywordMatches.filter((k) => k.found).length}/{result.keywordMatches.length}</span>
            </div>
          </div>

          {/* Job Context Card */}
          <div className="rounded-lg border bg-gray-50 p-3">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Detected Context</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-500 text-xs">Role</span>
                <p className="font-medium">{result.roleDetected}</p>
              </div>
              <div>
                <span className="text-gray-500 text-xs">Seniority</span>
                <p className="font-medium capitalize">{result.seniorityDetected}</p>
              </div>
              <div>
                <span className="text-gray-500 text-xs">Industry</span>
                <p className="font-medium">{result.industryDetected}</p>
              </div>
              <div>
                <span className="text-gray-500 text-xs">Match Score</span>
                <p className="font-medium" style={{ color: getScoreColor(result.overallScore) }}>
                  {result.overallScore}%
                </p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="keywords" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="keywords" className="text-xs">Keywords</TabsTrigger>
              <TabsTrigger value="gap" className="text-xs">Skills Gap</TabsTrigger>
              <TabsTrigger value="suggestions" className="text-xs">Tips</TabsTrigger>
              <TabsTrigger value="bullets" className="text-xs">Bullets</TabsTrigger>
            </TabsList>

            {/* Keywords Tab */}
            <TabsContent value="keywords" className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Keyword Analysis</h4>
                <span className="text-xs text-gray-500">
                  {result.keywordMatches.filter((k) => k.found).length} found / {result.keywordMatches.length} total
                </span>
              </div>

              {/* Found Keywords */}
              <div>
                <h5 className="text-xs font-medium text-green-600 mb-1.5 flex items-center gap-1">
                  <Check className="h-3 w-3" /> Found in Resume
                </h5>
                <div className="flex flex-wrap gap-1">
                  {result.keywordMatches
                    .filter((k) => k.found)
                    .map((km) => (
                      <Badge
                        key={km.keyword}
                        variant="outline"
                        className="bg-green-50 text-green-700 border-green-200 text-xs"
                      >
                        {getCategoryIcon(km.category)}
                        <span className="ml-1">{km.keyword}</span>
                      </Badge>
                    ))}
                  {result.keywordMatches.filter((k) => k.found).length === 0 && (
                    <p className="text-xs text-gray-400 italic">No keywords found</p>
                  )}
                </div>
              </div>

              {/* Missing Keywords */}
              <div>
                <h5 className="text-xs font-medium text-red-600 mb-1.5 flex items-center gap-1">
                  <X className="h-3 w-3" /> Missing from Resume
                </h5>
                <div className="space-y-1.5">
                  {result.keywordMatches
                    .filter((k) => !k.found)
                    .map((km) => (
                      <div
                        key={km.keyword}
                        className="flex items-center justify-between rounded-md border border-red-100 bg-red-50 px-2.5 py-1.5"
                      >
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(km.category)}
                          <span className="text-xs font-medium">{km.keyword}</span>
                          {getImportanceBadge(km.importance)}
                        </div>
                        {km.suggestedPlacement && (
                          <span className="text-[10px] text-gray-500">
                            Add to: {km.suggestedPlacement}
                          </span>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </TabsContent>

            {/* Skills Gap Tab */}
            <TabsContent value="gap" className="space-y-3">
              <h4 className="text-sm font-semibold">Skills Gap Analysis</h4>

              {/* Must-Have */}
              {result.skillsGap.mustHave.length > 0 && (
                <div>
                  <h5 className="text-xs font-medium text-red-600 mb-1.5 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Must-Have (Critical)
                  </h5>
                  <div className="space-y-1">
                    {result.skillsGap.mustHave.map((skill) => (
                      <div
                        key={skill}
                        className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5"
                      >
                        <X className="h-3 w-3 text-red-500" />
                        <span className="text-xs font-medium text-red-700">{skill}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Nice-to-Have */}
              {result.skillsGap.niceToHave.length > 0 && (
                <div>
                  <h5 className="text-xs font-medium text-orange-600 mb-1.5 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Nice-to-Have
                  </h5>
                  <div className="flex flex-wrap gap-1">
                    {result.skillsGap.niceToHave.map((skill) => (
                      <Badge
                        key={skill}
                        variant="outline"
                        className="bg-orange-50 text-orange-700 border-orange-200 text-xs"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Over-Qualified */}
              {result.skillsGap.overQualified.length > 0 && (
                <div>
                  <h5 className="text-xs font-medium text-blue-600 mb-1.5 flex items-center gap-1">
                    <Check className="h-3 w-3" /> Additional Skills (Not Required)
                  </h5>
                  <div className="flex flex-wrap gap-1">
                    {result.skillsGap.overQualified.map((skill) => (
                      <Badge
                        key={skill}
                        variant="outline"
                        className="bg-blue-50 text-blue-700 border-blue-200 text-xs"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {result.skillsGap.mustHave.length === 0 &&
                result.skillsGap.niceToHave.length === 0 && (
                  <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-center">
                    <Check className="h-5 w-5 text-green-500 mx-auto mb-1" />
                    <p className="text-sm font-medium text-green-700">No critical skills gap!</p>
                    <p className="text-xs text-green-600">
                      Your resume covers all critical requirements.
                    </p>
                  </div>
                )}
            </TabsContent>

            {/* Suggestions Tab */}
            <TabsContent value="suggestions" className="space-y-3">
              <h4 className="text-sm font-semibold">Tailoring Suggestions</h4>
              {result.tailoringSuggestions.length === 0 ? (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-center">
                  <Check className="h-5 w-5 text-green-500 mx-auto mb-1" />
                  <p className="text-sm font-medium text-green-700">Resume is well-tailored!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {result.tailoringSuggestions.map((suggestion, i) => (
                    <div
                      key={i}
                      className={`rounded-lg border p-3 text-sm ${
                        suggestion.priority === 'high'
                          ? 'border-red-200 bg-red-50'
                          : suggestion.priority === 'medium'
                          ? 'border-orange-200 bg-orange-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          {suggestion.priority === 'high' ? (
                            <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                          ) : suggestion.priority === 'medium' ? (
                            <AlertTriangle className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                          ) : (
                            <Target className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                          )}
                          <span className="font-medium capitalize">
                            {suggestion.section} — {suggestion.action}
                          </span>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-1.5 py-0 ${
                            suggestion.priority === 'high'
                              ? 'border-red-300 text-red-700'
                              : suggestion.priority === 'medium'
                              ? 'border-orange-300 text-orange-700'
                              : 'border-gray-300 text-gray-600'
                          }`}
                        >
                          {suggestion.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mb-1.5">{suggestion.reason}</p>
                      {suggestion.current && (
                        <div className="flex items-center gap-1.5 text-xs mt-1.5">
                          <span className="text-red-600 line-through truncate max-w-[200px]">
                            {suggestion.current}
                          </span>
                          <ArrowRight className="h-3 w-3 text-gray-400 shrink-0" />
                          <span className="text-green-600 truncate max-w-[200px]">
                            {suggestion.suggested}
                          </span>
                        </div>
                      )}
                      {!suggestion.current && suggestion.suggested && (
                        <p className="text-xs text-green-700 mt-1 font-medium">{suggestion.suggested}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Optimized Summary */}
              {result.optimizedSummary && (
                <div>
                  <h5 className="text-xs font-medium mb-1.5 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-violet-500" /> Suggested Summary
                  </h5>
                  <div className="rounded-lg border border-violet-200 bg-violet-50 p-3">
                    <p className="text-xs text-gray-700">{result.optimizedSummary}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 h-6 text-xs gap-1"
                      onClick={() => handleCopy(result.optimizedSummary)}
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Optimized Bullets Tab */}
            <TabsContent value="bullets" className="space-y-3">
              <h4 className="text-sm font-semibold">Optimized Bullets</h4>
              {result.optimizedBullets.length === 0 ? (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-center">
                  <p className="text-sm text-gray-500">
                    No bullet optimizations needed. Your bullets are well-structured!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {result.optimizedBullets.map((ob, i) => (
                    <div key={i} className="rounded-lg border p-3 space-y-2">
                      {/* Score improvement */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className={`h-6 w-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold ${
                              ob.scoreImprovement > 15
                                ? 'bg-green-500'
                                : ob.scoreImprovement > 5
                                ? 'bg-orange-500'
                                : 'bg-gray-400'
                            }`}
                          >
                            +{ob.scoreImprovement}
                          </div>
                          <span className="text-xs text-gray-500">score improvement</span>
                        </div>
                        {ob.keywordAdded.length > 0 && (
                          <div className="flex gap-1">
                            {ob.keywordAdded.map((kw) => (
                              <Badge
                                key={kw}
                                variant="outline"
                                className="text-[10px] px-1 py-0 bg-green-50 text-green-700 border-green-200"
                              >
                                +{kw}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Original */}
                      <div className="rounded border border-red-200 bg-red-50 p-2">
                        <p className="text-[10px] font-medium text-red-600 mb-0.5">Original</p>
                        <p className="text-xs text-gray-600">{ob.originalBullet}</p>
                      </div>

                      {/* Optimized */}
                      <div className="rounded border border-green-200 bg-green-50 p-2">
                        <p className="text-[10px] font-medium text-green-600 mb-0.5">Optimized</p>
                        <p className="text-xs text-gray-700">{ob.optimizedBullet}</p>
                      </div>

                      {/* Changes */}
                      {ob.changes.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {ob.changes.map((change, ci) => (
                            <span
                              key={ci}
                              className="text-[10px] text-gray-500 bg-gray-100 rounded px-1.5 py-0.5"
                            >
                              {change}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}

      {/* Empty State */}
      {!result && !isAnalyzing && (
        <div className="text-center py-8">
          <Target className="h-8 w-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-400">
            Paste a job description and click Analyze to see your match score
          </p>
        </div>
      )}
    </div>
  )
}
