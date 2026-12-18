'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import {
  SkipForward,
  ArrowRight,
  Clock,
  Mic,
  Video,
  Type,
  Send,
  X,
} from 'lucide-react'

interface Question {
  id: string
  text: string
  category: 'technical' | 'behavioral' | 'situational'
  difficulty: 'easy' | 'medium' | 'hard'
  hint?: string
  modelAnswer?: string
}

interface InterviewSessionProps {
  questions: Question[]
  sessionType: 'text' | 'voice' | 'webcam'
  onComplete?: (answers: Record<string, string>) => void
  onExit?: () => void
  className?: string
}

const categoryConfig = {
  technical: { label: 'Technical', color: 'bg-blue-100 text-blue-700' },
  behavioral: { label: 'Behavioral', color: 'bg-purple-100 text-purple-700' },
  situational: { label: 'Situational', color: 'bg-orange-100 text-orange-700' },
}

export function InterviewSession({
  questions,
  sessionType,
  onComplete,
  onExit,
  className,
}: InterviewSessionProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [answers, setAnswers] = React.useState<Record<string, string>>({})
  const [timer, setTimer] = React.useState(0)
  const [isTimerRunning, setIsTimerRunning] = React.useState(true)
  const [isRecording, setIsRecording] = React.useState(false)
  const [feedback, setFeedback] = React.useState<string | null>(null)

  const currentQuestion = questions[currentIndex]
  const progress = ((currentIndex + 1) / questions.length) * 100

  React.useEffect(() => {
    let interval: NodeJS.Timeout | undefined
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isTimerRunning])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      setFeedback(null)
    } else {
      onComplete?.(answers)
    }
  }

  const handleSkip = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      setFeedback(null)
    }
  }

  const handleSubmitAnswer = () => {
    if (sessionType === 'text' && answers[currentQuestion.id]) {
      setFeedback('Answer recorded. Click Next to continue.')
    }
  }

  const handleVoiceToggle = () => {
    setIsRecording(!isRecording)
    if (!isRecording) {
      setFeedback('Recording... Click Stop when done.')
    } else {
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: 'Voice response recorded' }))
      setFeedback('Voice response captured.')
    }
  }

  const handleWebcamToggle = () => {
    setIsRecording(!isRecording)
    if (!isRecording) {
      setFeedback('Webcam active... Click Stop when done.')
    } else {
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: 'Video response recorded' }))
      setFeedback('Video response captured.')
    }
  }

  return (
    <div className={cn('space-y-6', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onExit}>
            <X className="mr-2 h-4 w-4" />
            Exit
          </Button>
          <Badge variant="outline" className="capitalize">
            {sessionType === 'text' && <Type className="mr-1 h-3 w-3" />}
            {sessionType === 'voice' && <Mic className="mr-1 h-3 w-3" />}
            {sessionType === 'webcam' && <Video className="mr-1 h-3 w-3" />}
            {sessionType} Mode
          </Badge>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Clock className="h-4 w-4" />
            <span className="font-mono">{formatTime(timer)}</span>
          </div>
          <span className="text-sm text-gray-500">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>
      </div>

      <Progress value={progress} />

      <Card className="min-h-[400px]">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge className={categoryConfig[currentQuestion.category].color}>
              {categoryConfig[currentQuestion.category].label}
            </Badge>
            <Badge variant={currentQuestion.difficulty === 'easy' ? 'success' : currentQuestion.difficulty === 'medium' ? 'warning' : 'destructive'}>
              {currentQuestion.difficulty}
            </Badge>
          </div>
          <CardTitle className="text-xl leading-relaxed mt-4">
            {currentQuestion.text}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {sessionType === 'text' && (
            <Textarea
              placeholder="Type your answer here..."
              value={answers[currentQuestion.id] || ''}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))}
              className="min-h-[200px]"
            />
          )}

          {sessionType === 'voice' && (
            <div className="flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-12">
              <Button
                size="lg"
                variant={isRecording ? 'destructive' : 'default'}
                onClick={handleVoiceToggle}
                className="h-20 w-20 rounded-full"
              >
                <Mic className={cn('h-8 w-8', isRecording && 'animate-pulse')} />
              </Button>
              <p className="text-sm text-gray-500">
                {isRecording ? 'Recording... Click to stop' : 'Click to start recording'}
              </p>
            </div>
          )}

          {sessionType === 'webcam' && (
            <div className="flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-12">
              <div className="relative">
                <div className="h-64 w-80 rounded-lg bg-gray-900" />
                {isRecording && (
                  <div className="absolute top-2 right-2 flex items-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-xs text-white">REC</span>
                  </div>
                )}
              </div>
              <Button
                variant={isRecording ? 'destructive' : 'default'}
                onClick={handleWebcamToggle}
              >
                {isRecording ? 'Stop Recording' : 'Start Recording'}
              </Button>
            </div>
          )}

          {feedback && (
            <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
              {feedback}
            </div>
          )}

          <div className="flex items-center justify-between pt-4">
            <Button variant="outline" onClick={handleSkip}>
              Skip
              <SkipForward className="ml-2 h-4 w-4" />
            </Button>
            <div className="flex gap-3">
              {sessionType === 'text' && (
                <Button variant="outline" onClick={handleSubmitAnswer}>
                  <Send className="mr-2 h-4 w-4" />
                  Submit Answer
                </Button>
              )}
              <Button onClick={handleNext}>
                {currentIndex === questions.length - 1 ? 'Complete' : 'Next'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
