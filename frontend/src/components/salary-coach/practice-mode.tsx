'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem
} from '@/components/ui/select'
import {
  MessageSquare, Send, Loader2, ThumbsUp, ThumbsDown,
  Lightbulb, ArrowRight, Star
} from 'lucide-react'

interface Script {
  id: string
  script_type: string
  content: string
  confidence_score: number
}

interface Session {
  id: string
  target_role: string
  target_company: string
  offered_salary: string
  market_data: Record<string, unknown>
}

interface PracticeFeedback {
  score: number
  strengths: string[]
  improvements: string[]
  better_response: string
  tone_analysis: string
  key_points_missed: string[]
}

interface PracticeModeProps {
  sessionId: string
  session: Session
  onPractice: (sessionId: string, response: string, scriptType: string) => void
  feedback: PracticeFeedback | null
  isPracticing: boolean
}

const SCRIPT_TYPES = [
  { value: 'opening', label: 'Opening Pitch' },
  { value: 'counter', label: 'Counter Offer' },
  { value: 'closing', label: 'Closing' },
  { value: 'objection_handling', label: 'Objection Handling' },
]

export function PracticeMode({
  sessionId,
  session,
  onPractice,
  feedback,
  isPracticing,
}: PracticeModeProps) {
  const [userResponse, setUserResponse] = React.useState('')
  const [scriptType, setScriptType] = React.useState('opening')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!userResponse.trim() || isPracticing) return
    onPractice(sessionId, userResponse.trim(), scriptType)
    setUserResponse('')
  }

  const offeredSalary = Number(session.offered_salary)
  const marketData = session.market_data

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="h-4 w-4" />
            Practice Your Response
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-gray-50 p-4 text-sm">
            <div className="font-medium mb-2">Scenario</div>
            <p className="text-gray-600">
              You are negotiating a <strong>{session.target_role}</strong> role at{' '}
              <strong>{session.target_company}</strong>. They offered{' '}
              <strong>
                ${offeredSalary.toLocaleString()}
              </strong>
              . Market range is{' '}
              <strong>
                ${Number(marketData.market_salary_min || 0).toLocaleString()} - $
                {Number(marketData.market_salary_max || 0).toLocaleString()}
              </strong>
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Practice Scenario</label>
            <Select value={scriptType} onValueChange={setScriptType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SCRIPT_TYPES.map((st) => (
                  <SelectItem key={st.value} value={st.value}>
                    {st.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea
              placeholder="Type your negotiation response here... Be specific, reference market data, and practice your delivery."
              className="min-h-[160px]"
              value={userResponse}
              onChange={(e) => setUserResponse(e.target.value)}
            />
            <Button
              type="submit"
              disabled={!userResponse.trim() || isPracticing}
              className="w-full"
            >
              {isPracticing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Your Response...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Get AI Feedback
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {feedback ? (
          <>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <Star className="h-4 w-4" />
                    Your Score
                  </span>
                  <Badge
                    className={
                      feedback.score >= 7
                        ? 'bg-green-100 text-green-800'
                        : feedback.score >= 5
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                    }
                  >
                    {feedback.score}/10
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-gray-600 capitalize">
                  Tone: {feedback.tone_analysis}
                </div>
              </CardContent>
            </Card>

            {feedback.strengths.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <ThumbsUp className="h-4 w-4 text-green-600" />
                    Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {feedback.strengths.map((s, i) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="text-green-600 mt-0.5">+</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {feedback.improvements.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <ThumbsDown className="h-4 w-4 text-orange-600" />
                    Areas for Improvement
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {feedback.improvements.map((s, i) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="text-orange-600 mt-0.5">!</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {feedback.key_points_missed.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Lightbulb className="h-4 w-4 text-yellow-600" />
                    Key Points to Include
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {feedback.key_points_missed.map((p, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {p}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {feedback.better_response && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <ArrowRight className="h-4 w-4 text-blue-600" />
                    Suggested Better Response
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed bg-blue-50 p-3 rounded-lg">
                    {feedback.better_response}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <MessageSquare className="h-8 w-8 text-gray-300 mb-3" />
              <p className="text-sm text-gray-500 text-center">
                Practice your negotiation response and get AI-powered feedback
                on tone, confidence, and key points.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
