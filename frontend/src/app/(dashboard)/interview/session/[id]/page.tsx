'use client'

import * as React from 'react'
import { useRouter, useParams } from 'next/navigation'
import { api } from '@/lib/api'
import { InterviewSession } from '@/components/interview/interview-session'
import { InterviewFeedback } from '@/components/interview/interview-feedback'
import { useUIStore } from '@/stores/ui-store'
import { Loader2 } from 'lucide-react'

interface Question {
  id: string
  text: string
  category: 'technical' | 'behavioral' | 'situational'
  difficulty: 'easy' | 'medium' | 'hard'
  hint?: string
  modelAnswer?: string
}

interface SessionData {
  id: string
  job_title: string
  job_description?: string
  status: 'in_progress' | 'completed' | 'cancelled'
  session_type: 'text' | 'voice' | 'webcam'
  questions: Question[]
  created_at: string
  updated_at: string
}

export default function InterviewSessionPage() {
  const router = useRouter()
  const params = useParams()
  const sessionId = params.id as string
  const { addToast } = useUIStore()

  const [isLoading, setIsLoading] = React.useState(true)
  const [session, setSession] = React.useState<SessionData | null>(null)
  const [questions, setQuestions] = React.useState<Question[]>([])
  const [sessionComplete, setSessionComplete] = React.useState(false)
  const [isCompleting, setIsCompleting] = React.useState(false)

  React.useEffect(() => {
    async function fetchSession() {
      try {
        const data = await api.get<SessionData>(`/interviews/sessions/${sessionId}/`)
        setSession(data)
        setQuestions(data.questions || [])

        if (data.status === 'completed') {
          setSessionComplete(true)
        }
      } catch (err) {
        addToast({
          title: 'Failed to load interview session',
          description: err instanceof Error ? err.message : 'An error occurred',
          variant: 'error',
        })
        router.push('/interview')
      } finally {
        setIsLoading(false)
      }
    }

    if (sessionId) {
      fetchSession()
    }
  }, [sessionId])

  const handleComplete = async (answers: Record<string, string>) => {
    setIsCompleting(true)
    try {
      for (const [questionId, answer] of Object.entries(answers)) {
        if (answer.trim()) {
          await api.postWithRetry(`/interviews/sessions/${sessionId}/questions/${questionId}/answer/`, {
            answer,
          })
        }
      }

      await api.postWithRetry(`/interviews/sessions/${sessionId}/complete/`, {})

      setSessionComplete(true)
      addToast({ title: 'Interview session completed!', variant: 'success' })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'An error occurred'
      addToast({
        title: 'Failed to submit answers',
        description: msg.includes('429') || msg.includes('rate limit')
          ? 'Rate limit exceeded. Please wait and try again.'
          : msg.includes('503') || msg.includes('502')
          ? 'AI service temporarily busy. Please try again.'
          : msg,
        variant: 'error',
      })
    } finally {
      setIsCompleting(false)
    }
  }

  const handleExit = () => {
    router.push('/interview')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (!session) {
    return null
  }

  if (sessionComplete) {
    return (
      <div className="space-y-6">
        <InterviewFeedback
          sessionType={session.session_type}
          onRetake={() => {
            setSessionComplete(false)
          }}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <InterviewSession
        questions={questions}
        sessionType={session.session_type}
        onComplete={handleComplete}
        onExit={handleExit}
      />
    </div>
  )
}
