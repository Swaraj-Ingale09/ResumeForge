'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { QuestionCard } from './question-card'
import { QuestionGenerator } from './question-generator'
import { api } from '@/lib/api'
import {
  Mic,
  Video,
  Type,
  Play,
  History,
  Sparkles,
  Brain,
  Clock,
  Trophy,
  FileText,
  Loader2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react'

interface Question {
  id: string
  text: string
  category: 'technical' | 'behavioral' | 'situational'
  difficulty: 'easy' | 'medium' | 'hard'
  hint?: string
  modelAnswer?: string
}

interface PastSession {
  id: string
  date: string
  score: number
  questionsCount: number
  type: 'text' | 'voice' | 'webcam'
}

interface InterviewCoachProps {
  onStartSession?: (type: 'text' | 'voice' | 'webcam', questions: Question[]) => void
  className?: string
}

export function InterviewCoach({ onStartSession, className }: InterviewCoachProps) {
  const [sessionType, setSessionType] = React.useState<'text' | 'voice' | 'webcam'>('text')
  const [questions, setQuestions] = React.useState<Question[]>([])
  const [pastSessions, setPastSessions] = React.useState<PastSession[]>([])
  const [activeTab, setActiveTab] = React.useState('coach')
  const [isLoading, setIsLoading] = React.useState(true)
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [jobTitle, setJobTitle] = React.useState('')
  const [company, setCompany] = React.useState('')
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    loadSessions()
  }, [])

  async function loadSessions() {
    setIsLoading(true)
    try {
      const data = await api.get<{ results: Record<string, unknown>[] }>('/interviews/sessions/')
      const sessions: PastSession[] = data.results.map((s) => ({
        id: s.id as string,
        date: (s.created_at as string) || new Date().toISOString(),
        score: (s.score as number) || 0,
        questionsCount: (s.question_count as number) || 0,
        type: 'text' as const,
      }))
      setPastSessions(sessions)
    } catch {
      setPastSessions([])
    }
    setIsLoading(false)
  }

  const handleGenerateQuestions = async () => {
    if (!jobTitle) return
    setIsGenerating(true)
    setError(null)
    try {
      const data = await api.postWithRetry<{ questions: Record<string, unknown>[] }>('/interviews/sessions/generate_questions/', {
        job_title: jobTitle,
        company: company || '',
        question_count: 10,
        question_types: ['behavioral', 'technical', 'situational'],
      })
      const generated: Question[] = (data.questions || []).map((q: Record<string, unknown>, i: number) => ({
        id: (q.id as string) || `gen-${i}`,
        text: (q.question_text as string) || '',
        category: (q.question_type as Question['category']) || 'behavioral',
        difficulty: 'medium' as const,
        hint: (q.expected_points as string[])?.[0] || undefined,
        modelAnswer: undefined,
      }))
      setQuestions(generated)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate questions'
      if (msg.includes('429') || msg.includes('rate limit')) {
        setError('Rate limit exceeded. Please wait a moment and try again.')
      } else if (msg.includes('503') || msg.includes('502')) {
        setError('AI service is temporarily busy. Please try again in a moment.')
      } else {
        setError(msg)
      }
    }
    setIsGenerating(false)
  }

  const handleStartSession = () => {
    onStartSession?.(sessionType, questions)
  }

  const sessionTypeConfig = {
    text: { icon: Type, label: 'Text Mode', description: 'Type your answers' },
    voice: { icon: Mic, label: 'Voice Mode', description: 'Speak your answers' },
    webcam: { icon: Video, label: 'Webcam Mode', description: 'Video interview practice' },
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start">
          <TabsTrigger value="coach">
            <Brain className="mr-2 h-4 w-4" />
            Interview Coach
          </TabsTrigger>
          <TabsTrigger value="questions">
            <FileText className="mr-2 h-4 w-4" />
            Question Bank
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="mr-2 h-4 w-4" />
            Past Sessions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="coach" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Start Interview Session
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Job Info */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-sm font-medium">Job Title</label>
                  <Input
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Senior Software Engineer"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Company <span className="text-gray-400 font-normal">(optional)</span></label>
                  <Input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Google"
                  />
                </div>
              </div>

              {/* Session Type */}
              <div className="grid gap-4 md:grid-cols-3">
                {(Object.entries(sessionTypeConfig) as [keyof typeof sessionTypeConfig, typeof sessionTypeConfig[keyof typeof sessionTypeConfig]][]).map(([key, config]) => (
                  <button
                    key={key}
                    onClick={() => setSessionType(key)}
                    className={cn(
                      'flex flex-col items-center gap-3 rounded-xl border-2 p-6 transition-all',
                      sessionType === key
                        ? 'border-black bg-black text-white'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    )}
                  >
                    <config.icon className="h-8 w-8" />
                    <div className="text-center">
                      <p className="font-semibold">{config.label}</p>
                      <p className={cn(
                        'text-sm',
                        sessionType === key ? 'text-gray-300' : 'text-gray-500'
                      )}>
                        {config.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
                <div>
                  <p className="font-medium">Questions Ready</p>
                  <p className="text-sm text-gray-500">
                    {questions.length > 0
                      ? `${questions.length} questions generated`
                      : 'Enter job title to generate questions'}
                  </p>
                </div>
                <div className="flex gap-2">
                  {questions.length === 0 ? (
                    <Button onClick={handleGenerateQuestions} disabled={!jobTitle || isGenerating} className="gap-2">
                      {isGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Generate Questions
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button size="lg" onClick={handleStartSession}>
                      <Play className="mr-2 h-5 w-5" />
                      Start Interview
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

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
                      onClick={handleGenerateQuestions}
                      disabled={!jobTitle}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Retry
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {questions.length > 0 && (
            <div>
              <h3 className="mb-4 text-lg font-semibold">Preview Questions</h3>
              <div className="space-y-4">
                {questions.slice(0, 3).map((question) => (
                  <QuestionCard key={question.id} question={question} />
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="questions" className="mt-6">
          <QuestionGenerator />
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Past Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : pastSessions.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">No past sessions yet.</p>
              ) : (
                <div className="space-y-4">
                  {pastSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between rounded-lg border p-4 hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                          <Type className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium capitalize">Interview Session</p>
                          <p className="text-sm text-gray-500">{new Date(session.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={session.score >= 80 ? 'success' : session.score >= 60 ? 'warning' : 'destructive'}>
                          <Trophy className="mr-1 h-3 w-3" />
                          {session.score}%
                        </Badge>
                        <span className="text-sm text-gray-500">{session.questionsCount} questions</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
