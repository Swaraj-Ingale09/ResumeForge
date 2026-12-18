'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Lightbulb,
  BookOpen,
  Clock,
  ChevronDown,
  ChevronUp,
  Star,
} from 'lucide-react'

interface Question {
  id: string
  text: string
  category: 'technical' | 'behavioral' | 'situational'
  difficulty: 'easy' | 'medium' | 'hard'
  hint?: string
  modelAnswer?: string
}

interface QuestionCardProps {
  question: Question
  showTimer?: boolean
  showHint?: boolean
  showModelAnswer?: boolean
  answer?: string
  onAnswerChange?: (answer: string) => void
  onBookmark?: (questionId: string) => void
  isBookmarked?: boolean
  className?: string
}

const categoryConfig = {
  technical: { label: 'Technical', color: 'bg-blue-100 text-blue-700' },
  behavioral: { label: 'Behavioral', color: 'bg-purple-100 text-purple-700' },
  situational: { label: 'Situational', color: 'bg-orange-100 text-orange-700' },
}

const difficultyConfig = {
  easy: { label: 'Easy', color: 'success' },
  medium: { label: 'Medium', color: 'warning' },
  hard: { label: 'Hard', color: 'destructive' },
}

export function QuestionCard({
  question,
  showTimer = false,
  showHint = false,
  showModelAnswer = false,
  answer = '',
  onAnswerChange,
  onBookmark,
  isBookmarked = false,
  className,
}: QuestionCardProps) {
  const [showHintState, setShowHintState] = React.useState(false)
  const [showModelAnswerState, setShowModelAnswerState] = React.useState(false)
  const [timer, setTimer] = React.useState(0)
  const [isTimerRunning, setIsTimerRunning] = React.useState(false)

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

  const category = categoryConfig[question.category]
  const difficulty = difficultyConfig[question.difficulty]

  return (
    <Card className={cn('transition-all hover:shadow-md', className)}>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className={category.color}>{category.label}</Badge>
                <Badge variant={difficulty.color as 'success' | 'warning' | 'destructive'}>
                  {difficulty.label}
                </Badge>
                {showTimer && (
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Clock className="h-4 w-4" />
                    <span className="font-mono">{formatTime(timer)}</span>
                  </div>
                )}
              </div>
              <p className="text-base font-medium leading-relaxed">{question.text}</p>
            </div>
            {onBookmark && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onBookmark(question.id)}
                className={cn(isBookmarked && 'text-yellow-500')}
              >
                <Star className={cn('h-5 w-5', isBookmarked && 'fill-current')} />
              </Button>
            )}
          </div>

          {showTimer && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsTimerRunning(!isTimerRunning)}
              >
                {isTimerRunning ? 'Pause' : 'Start Timer'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setTimer(0); setIsTimerRunning(false); }}
              >
                Reset
              </Button>
            </div>
          )}

          {onAnswerChange && (
            <Textarea
              placeholder="Type your answer here..."
              value={answer}
              onChange={(e) => onAnswerChange(e.target.value)}
              className="min-h-[120px]"
            />
          )}

          <div className="flex flex-wrap gap-2">
            {question.hint && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHintState(!showHintState)}
                className="gap-1.5"
              >
                <Lightbulb className="h-4 w-4" />
                {showHintState ? 'Hide Hint' : 'Show Hint'}
                {showHintState ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </Button>
            )}
            {question.modelAnswer && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowModelAnswerState(!showModelAnswerState)}
                className="gap-1.5"
              >
                <BookOpen className="h-4 w-4" />
                {showModelAnswerState ? 'Hide Answer' : 'Show Model Answer'}
                {showModelAnswerState ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </Button>
            )}
          </div>

          {showHintState && question.hint && (
            <div className="rounded-lg bg-yellow-50 p-4 border border-yellow-200">
              <div className="flex items-center gap-2 text-sm font-medium text-yellow-700 mb-1">
                <Lightbulb className="h-4 w-4" />
                Hint
              </div>
              <p className="text-sm text-yellow-600">{question.hint}</p>
            </div>
          )}

          {showModelAnswerState && question.modelAnswer && (
            <div className="rounded-lg bg-green-50 p-4 border border-green-200">
              <div className="flex items-center gap-2 text-sm font-medium text-green-700 mb-1">
                <BookOpen className="h-4 w-4" />
                Model Answer
              </div>
              <p className="text-sm text-green-600">{question.modelAnswer}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
