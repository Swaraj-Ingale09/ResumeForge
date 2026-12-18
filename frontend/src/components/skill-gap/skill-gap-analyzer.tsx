'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem
} from '@/components/ui/select'
import {
  Target, Search, X, Plus, Loader2, Sparkles, History, BarChart3,
  GitCompare, Route, CheckCircle2, BookOpen, TrendingUp, Download,
  FileText, AlertCircle
} from 'lucide-react'
import { useSkillGapStore } from '@/stores/skill-gap-store'
import { SkillExtractor } from './skill-extractor'
import { GapVisualization } from './gap-visualization'
import { LearningRecommendations } from './learning-recommendations'
import { MarketIntelligencePanel } from './market-intelligence'
import { CareerTrajectoryPanel } from './career-trajectory'
import { ProgressTracker } from './progress-tracker'
import { SkillComparison } from './skill-comparison'
import { ExportReport } from './export-report'

const TARGET_ROLES = [
  'Senior Frontend Engineer',
  'Senior Backend Engineer',
  'Full Stack Developer',
  'DevOps Engineer',
  'Data Engineer',
  'Machine Learning Engineer',
  'Engineering Manager',
  'Platform Engineer',
  'Site Reliability Engineer',
  'Cloud Architect',
  'Staff Engineer',
  'Principal Engineer',
  'Technical Lead',
  'Mobile Developer',
  'Security Engineer',
  'Data Scientist',
  'AI/ML Engineer',
  'Product Manager (Technical)',
]

const PROFICIENCY_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'] as const

export function SkillGapAnalyzer() {
  const {
    currentSkills,
    targetRole,
    jobDescription,
    parsedJD,
    analysis,
    analyses,
    isAnalyzing,
    isParsingJD,
    isLoadingHistory,
    error,
    setTargetRole,
    setJobDescription,
    addCurrentSkill,
    removeCurrentSkill,
    setCurrentSkills,
    parseJD,
    analyzeGap,
    loadHistory,
    loadAnalysis,
    clearAnalysis,
    clearError,
  } = useSkillGapStore()

  const [newSkillName, setNewSkillName] = React.useState('')
  const [newSkillCategory, setNewSkillCategory] = React.useState('Other')
  const [newSkillProficiency, setNewSkillProficiency] = React.useState<string>('intermediate')
  const [showExtractor, setShowExtractor] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState('input')
  const [historyLoaded, setHistoryLoaded] = React.useState(false)

  React.useEffect(() => {
    if (!historyLoaded) {
      loadHistory()
      setHistoryLoaded(true)
    }
  }, [loadHistory, historyLoaded])

  // Auto-parse JD when user pastes content (debounced)
  React.useEffect(() => {
    if (!jobDescription || jobDescription.trim().length < 50) {
      return
    }
    const timer = setTimeout(() => {
      parseJD(jobDescription)
    }, 800)
    return () => clearTimeout(timer)
  }, [jobDescription, parseJD])

  const addSkill = () => {
    if (!newSkillName.trim()) return
    if (currentSkills.some((s) => s.name.toLowerCase() === newSkillName.toLowerCase())) return
    addCurrentSkill({
      name: newSkillName.trim(),
      category: newSkillCategory,
      proficiency: newSkillProficiency,
      source: 'manual',
    })
    setNewSkillName('')
  }

  const handleAnalyze = async () => {
    const result = await analyzeGap()
    if (result) {
      setActiveTab('results')
      loadHistory()
    }
  }

  const handleLoadAnalysis = async (id: string) => {
    await loadAnalysis(id)
    setActiveTab('results')
  }

  return (
    <div className="space-y-6">
      {/* Error Banner */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 flex items-center justify-between">
          <p className="text-sm text-red-700">{error}</p>
          <button onClick={clearError} className="text-red-500 hover:text-red-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="input" className="gap-2">
            <Target className="h-4 w-4" />
            Input
          </TabsTrigger>
          <TabsTrigger value="results" className="gap-2" disabled={!analysis}>
            <BarChart3 className="h-4 w-4" />
            Results
          </TabsTrigger>
          <TabsTrigger value="compare" className="gap-2" disabled={!analysis}>
            <GitCompare className="h-4 w-4" />
            Compare
          </TabsTrigger>
          <TabsTrigger value="progress" className="gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Progress
          </TabsTrigger>
        </TabsList>

        {/* INPUT TAB */}
        <TabsContent value="input" className="space-y-6">
          {/* Target Role */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Target Role
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Input
                  placeholder="e.g. Senior Frontend Engineer, React Developer, DevOps Lead..."
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                />
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_ROLES.slice(0, 6).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setTargetRole(role)}
                      className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
                        targetRole === role
                          ? 'bg-foreground text-background'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Job Description (Optional)</label>
                <Textarea
                  placeholder="Paste the job description for more accurate analysis...&#10;&#10;The AI will parse and extract required skills, experience level, and tailor the gap analysis to this specific role."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={5}
                  className="font-mono text-sm"
                />
              </div>

              {/* JD Parsing Preview */}
              {isParsingJD && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Parsing job description...
                </div>
              )}
              {parsedJD && !isParsingJD && (
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm font-semibold text-primary">JD Parsed Successfully</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {Math.round(parsedJD.overall_confidence * 100)}% confidence
                    </Badge>
                  </div>

                  <div className="grid gap-2 text-sm md:grid-cols-2">
                    <div>
                      <span className="text-muted-foreground">Detected Role:</span>
                      <span className="ml-1 font-medium">{parsedJD.role_title}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Experience:</span>
                      <span className="ml-1 font-medium capitalize">
                        {parsedJD.experience_level.seniority_level}
                        {parsedJD.experience_level.min_years && ` (${parsedJD.experience_level.min_years}${parsedJD.experience_level.max_years ? `-${parsedJD.experience_level.max_years}` : ''} years)`}
                      </span>
                    </div>
                  </div>

                  {parsedJD.required_skills.length > 0 && (
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">Required Skills Found:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {parsedJD.required_skills.map((s) => (
                          <Badge key={s.canonical_name} variant="secondary" className="text-xs bg-red-100 text-red-700">
                            {s.canonical_name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {parsedJD.preferred_skills.length > 0 && (
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">Preferred Skills Found:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {parsedJD.preferred_skills.map((s) => (
                          <Badge key={s.canonical_name} variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                            {s.canonical_name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {parsedJD.responsibilities.length > 0 && (
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">
                        {parsedJD.responsibilities.length} responsibilities extracted
                      </span>
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground">
                    Add your current skills below, then click Analyze to compare against these requirements.
                  </p>
                </div>
              )}
              {!parsedJD && !isParsingJD && jobDescription && jobDescription.length >= 50 && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertCircle className="h-4 w-4" />
                  Could not parse JD. Analysis will use raw text.
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Skill Extraction */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Current Skills</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Optional — add your skills for a personalized gap analysis</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExtractor(!showExtractor)}
              className="gap-2"
            >
              <Sparkles className="h-4 w-4 text-purple-500" />
              {showExtractor ? 'Hide' : 'AI Extract Skills'}
            </Button>
          </div>

          {showExtractor && <SkillExtractor />}

          {/* Manual Skill Input */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="grid gap-3 md:grid-cols-4">
                <div className="md:col-span-2">
                  <Input
                    placeholder="Type a skill name..."
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                  />
                </div>
                <Select value={newSkillCategory} onValueChange={setNewSkillCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {['Programming Languages', 'Frameworks', 'Tools', 'Databases', 'Cloud Platforms', 'DevOps', 'Testing', 'Design', 'Soft Skills', 'Other'].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Select value={newSkillProficiency} onValueChange={setNewSkillProficiency}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROFICIENCY_LEVELS.map((l) => (
                        <SelectItem key={l} value={l}>{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button onClick={addSkill} size="icon" variant="outline">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {currentSkills.map((skill) => (
                  <Badge key={skill.name} variant="secondary" className="gap-1 pr-1.5 py-1.5">
                    <span>{skill.name}</span>
                    <span className="ml-0.5 text-[10px] text-gray-400 capitalize">({skill.proficiency})</span>
                    {skill.source !== 'manual' && (
                      <span className="ml-0.5 rounded bg-purple-100 px-1 text-[9px] text-purple-600">AI</span>
                    )}
                    <button
                      className="ml-1 rounded-full p-0.5 hover:bg-gray-300 transition-colors"
                      onClick={() => removeCurrentSkill(skill.name)}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
                {currentSkills.length === 0 && (
                  <p className="text-sm text-gray-400">
                    No skills added yet. You can still analyze based on your target role, or add skills for a more personalized analysis.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Analyze Button */}
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing || (!targetRole && !jobDescription && currentSkills.length === 0)}
            className="w-full gap-2"
            size="lg"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                AI Analyzing Skill Gap...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Analyze Skill Gap
              </>
            )}
          </Button>

          {/* History */}
          {analyses.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <History className="h-4 w-4" />
                  Recent Analyses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analyses.slice(0, 5).map((a) => (
                    <button
                      key={a.id}
                      onClick={() => handleLoadAnalysis(a.id)}
                      className="flex w-full items-center justify-between rounded-lg border p-3 text-left hover:bg-gray-50 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium">{a.target_role}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(a.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge className={`${
                        a.overall_match >= 70 ? 'bg-green-100 text-green-700' :
                        a.overall_match >= 40 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {a.overall_match}%
                      </Badge>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* RESULTS TAB */}
        <TabsContent value="results" className="space-y-6">
          {analysis ? (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-bold">
                    Results: {analysis.target_role || 'Skill Gap Analysis'}
                  </h2>
                  {analysis.confidence_score && (
                    <Badge variant="outline" className={`text-xs ${
                      analysis.confidence_score >= 0.8 ? 'border-green-500 text-green-700' :
                      analysis.confidence_score >= 0.6 ? 'border-yellow-500 text-yellow-700' :
                      'border-red-500 text-red-700'
                    }`}>
                      {Math.round(analysis.confidence_score * 100)}% confidence
                    </Badge>
                  )}
                </div>
                <Button variant="outline" size="sm" onClick={() => setActiveTab('input')}>
                  New Analysis
                </Button>
              </div>

              <Tabs defaultValue="overview" className="space-y-4">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="market">Market</TabsTrigger>
                  <TabsTrigger value="career">Career Path</TabsTrigger>
                  <TabsTrigger value="learning">Learning</TabsTrigger>
                  <TabsTrigger value="export">Export</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                  <GapVisualization analysis={analysis} />
                </TabsContent>

                <TabsContent value="market">
                  {analysis.market_intelligence && (
                    <MarketIntelligencePanel
                      data={analysis.market_intelligence}
                      missingSkills={(analysis.missing_skills ?? []).map((s) => s.name)}
                    />
                  )}
                </TabsContent>

                <TabsContent value="career">
                  {analysis.career_trajectory && (
                    <CareerTrajectoryPanel
                      data={analysis.career_trajectory}
                      targetRole={analysis.target_role}
                    />
                  )}
                </TabsContent>

                <TabsContent value="learning">
                  <LearningRecommendations
                    missingSkills={analysis.missing_skills ?? []}
                    learningPlan={(analysis.ai_raw_response as Record<string, unknown>)?.learning_plan as any}
                  />
                </TabsContent>

                <TabsContent value="export">
                  <ExportReport analysis={analysis} />
                </TabsContent>
              </Tabs>
            </>
          ) : (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Analysis Yet</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Enter a target role, paste a job description, or add your current skills — then click "Analyze Skill Gap" to get started.
                </p>
                <Button variant="outline" className="mt-4 gap-2" onClick={() => setActiveTab('input')}>
                  <Search className="h-4 w-4" />
                  Start Analysis
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* COMPARE TAB */}
        <TabsContent value="compare" className="space-y-6">
          {analysis && (
            <SkillComparison
              requiredSkills={analysis.required_skills ?? []}
              matchedSkills={analysis.matched_skills ?? []}
              missingSkills={analysis.missing_skills ?? []}
            />
          )}
        </TabsContent>

        {/* PROGRESS TAB */}
        <TabsContent value="progress" className="space-y-6">
          <ProgressTracker
            missingSkills={analysis?.missing_skills || []}
            analysisId={analysis?.id}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
