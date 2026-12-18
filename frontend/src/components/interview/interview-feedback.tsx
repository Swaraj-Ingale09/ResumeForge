'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScoreGauge } from '@/components/ai/score-gauge'
import {
  Trophy,
  Target,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  BarChart3,
  Brain,
  MessageSquare,
  Mic,
  Video,
  RefreshCw,
} from 'lucide-react'

interface QuestionReview {
  id: string
  question: string
  userAnswer: string
  score: number
  feedback: string
  category: string
}

interface InterviewFeedbackProps {
  overallScore: number
  grade: string
  categoryScores: { name: string; score: number }[]
  strengths: string[]
  improvements: string[]
  ummCount?: number
  confidenceScore: number
  clarityScore: number
  technicalDepthScore: number
  questionReviews: QuestionReview[]
  sessionType: 'text' | 'voice' | 'webcam'
  onRetake?: () => void
  className?: string
}

const defaultFeedback: InterviewFeedbackProps = {
  overallScore: 78,
  grade: 'B+',
  categoryScores: [
    { name: 'Technical', score: 82 },
    { name: 'Behavioral', score: 75 },
    { name: 'Communication', score: 80 },
  ],
  strengths: [
    'Strong technical knowledge demonstrated',
    'Good use of specific examples',
    'Clear and structured responses',
  ],
  improvements: [
    'Provide more quantifiable achievements',
    'Practice STAR method for behavioral questions',
    'Work on reducing filler words',
  ],
  ummCount: 12,
  confidenceScore: 75,
  clarityScore: 80,
  technicalDepthScore: 82,
  questionReviews: [
    {
      id: '1',
      question: 'Tell me about a time you debugged a complex issue.',
      userAnswer: 'I used systematic debugging, checking logs, isolating variables, and found the root cause was a race condition.',
      score: 85,
      feedback: 'Good approach described. Could add more specific tools used and business impact.',
      category: 'Behavioral',
    },
    {
      id: '2',
      question: 'Explain the difference between REST and GraphQL.',
      userAnswer: 'REST uses multiple endpoints, GraphQL uses one. REST is simpler, GraphQL is more flexible.',
      score: 70,
      feedback: 'Basic understanding shown. Elaborate on use cases, performance implications, and real-world examples.',
      category: 'Technical',
    },
  ],
  sessionType: 'text',
}

export function InterviewFeedback({
  overallScore = defaultFeedback.overallScore,
  grade = defaultFeedback.grade,
  categoryScores = defaultFeedback.categoryScores,
  strengths = defaultFeedback.strengths,
  improvements = defaultFeedback.improvements,
  ummCount = defaultFeedback.ummCount,
  confidenceScore = defaultFeedback.confidenceScore,
  clarityScore = defaultFeedback.clarityScore,
  technicalDepthScore = defaultFeedback.technicalDepthScore,
  questionReviews = defaultFeedback.questionReviews,
  sessionType = defaultFeedback.sessionType,
  onRetake,
  className,
}: Partial<InterviewFeedbackProps> & { sessionType: 'text' | 'voice' | 'webcam' }) {
  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'text-green-500'
    if (grade.startsWith('B')) return 'text-blue-500'
    if (grade.startsWith('C')) return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Interview Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
            <div className="flex flex-col items-center">
              <ScoreGauge score={overallScore} label="Overall Score" size="lg" />
              <span className={cn('mt-2 text-4xl font-bold', getGradeColor(grade))}>
                {grade}
              </span>
            </div>

            <div className="flex-1 space-y-4 w-full">
              <h3 className="font-semibold">Category Scores</h3>
              {categoryScores.map((cat, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{cat.name}</span>
                    <span className="text-sm font-medium">{cat.score}%</span>
                  </div>
                  <Progress value={cat.score} />
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {(sessionType === 'voice' || sessionType === 'webcam') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {sessionType === 'voice' ? <Mic className="h-5 w-5" /> : <Video className="h-5 w-5" />}
              {sessionType === 'voice' ? 'Voice' : 'Video'} Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="text-center">
                <ScoreGauge score={confidenceScore} label="Confidence" size="md" />
              </div>
              <div className="text-center">
                <ScoreGauge score={clarityScore} label="Clarity" size="md" />
              </div>
              <div className="text-center">
                <ScoreGauge score={technicalDepthScore} label="Technical Depth" size="md" />
              </div>
            </div>
            {sessionType === 'voice' && ummCount !== undefined && (
              <div className="mt-6 flex items-center justify-center gap-4">
                <Badge variant={ummCount <= 5 ? 'success' : ummCount <= 15 ? 'warning' : 'destructive'}>
                  "Umm" Count: {ummCount}
                </Badge>
                <p className="text-sm text-gray-500">
                  {ummCount <= 5 ? 'Excellent! Minimal filler words.' : ummCount <= 15 ? 'Good, but try to reduce filler words.' : 'Practice reducing filler words.'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {strengths.map((strength, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                  {strength}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <AlertCircle className="h-5 w-5" />
              Areas for Improvement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {improvements.map((improvement, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                  {improvement}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Question-by-Question Review
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {questionReviews.map((review) => (
              <div key={review.id} className="rounded-lg border p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{review.category}</Badge>
                      <Badge variant={review.score >= 80 ? 'success' : review.score >= 60 ? 'warning' : 'destructive'}>
                        {review.score}%
                      </Badge>
                    </div>
                    <p className="font-medium text-sm">{review.question}</p>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Your Answer:</span> {review.userAnswer}
                    </p>
                    <p className="text-sm text-blue-600">
                      <span className="font-medium">Feedback:</span> {review.feedback}
                    </p>
                  </div>
                  {review.score >= 80 ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />
                  ) : review.score >= 60 ? (
                    <AlertCircle className="h-5 w-5 shrink-0 text-yellow-500" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-red-500" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Recommended Practice Areas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {['STAR Method', 'Technical Deep Dives', 'Behavioral Questions', 'System Design', 'Communication'].map((area) => (
              <Badge key={area} variant="secondary" className="text-sm">
                {area}
              </Badge>
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            <Button onClick={onRetake}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retake Interview
            </Button>
            <Button variant="outline">
              <TrendingUp className="mr-2 h-4 w-4" />
              View Progress
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
