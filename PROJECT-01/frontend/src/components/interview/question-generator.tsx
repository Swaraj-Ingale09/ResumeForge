'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { QuestionCard } from './question-card'
import {
  Search,
  Filter,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  RefreshCw,
  Download,
} from 'lucide-react'

interface Question {
  id: string
  text: string
  category: 'technical' | 'behavioral' | 'situational'
  difficulty: 'easy' | 'medium' | 'hard'
  hint?: string
  modelAnswer?: string
}

interface QuestionGeneratorProps {
  onGenerate?: () => void
  isGenerating?: boolean
  className?: string
}

const allQuestions: Question[] = [
  {
    id: '1',
    text: 'Tell me about a time when you had to debug a complex production issue. How did you approach it?',
    category: 'behavioral',
    difficulty: 'medium',
    hint: 'Think about your systematic debugging process and communication with stakeholders.',
    modelAnswer: 'Start with the impact assessment, then describe your debugging methodology.',
  },
  {
    id: '2',
    text: 'Explain the difference between REST and GraphQL. When would you choose one over the other?',
    category: 'technical',
    difficulty: 'medium',
    hint: 'Consider data fetching patterns, client requirements, and API design philosophy.',
    modelAnswer: 'REST uses multiple endpoints with fixed data structures, while GraphQL uses a single endpoint with flexible queries.',
  },
  {
    id: '3',
    text: 'Describe a situation where you disagreed with a technical decision. How did you handle it?',
    category: 'situational',
    difficulty: 'hard',
    hint: 'Focus on your communication skills and ability to compromise.',
    modelAnswer: 'Present your case with data and alternatives, listen to others\' perspectives.',
  },
  {
    id: '4',
    text: 'How do you ensure your code is maintainable and scalable?',
    category: 'technical',
    difficulty: 'easy',
    hint: 'Think about design patterns, documentation, and testing strategies.',
    modelAnswer: 'I follow SOLID principles, write comprehensive tests, document complex logic.',
  },
  {
    id: '5',
    text: 'Tell me about a project you\'re most proud of and why.',
    category: 'behavioral',
    difficulty: 'easy',
    hint: 'Choose something that showcases both technical skills and impact.',
    modelAnswer: 'Describe the challenge, your approach, the technologies used, and the measurable impact.',
  },
  {
    id: '6',
    text: 'How would you design a real-time chat application?',
    category: 'technical',
    difficulty: 'hard',
    hint: 'Consider WebSocket connections, message persistence, and scalability.',
    modelAnswer: 'Discuss WebSocket protocol, message queues, database choices, and scaling strategies.',
  },
]

export function QuestionGenerator({
  onGenerate,
  isGenerating = false,
  className,
}: QuestionGeneratorProps) {
  const [questions, setQuestions] = React.useState<Question[]>(allQuestions)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [categoryFilter, setCategoryFilter] = React.useState<string>('all')
  const [difficultyFilter, setDifficultyFilter] = React.useState<string>('all')
  const [bookmarkedQuestions, setBookmarkedQuestions] = React.useState<Set<string>>(new Set())

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = q.text.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || q.category === categoryFilter
    const matchesDifficulty = difficultyFilter === 'all' || q.difficulty === difficultyFilter
    return matchesSearch && matchesCategory && matchesDifficulty
  })

  const handleBookmark = (questionId: string) => {
    setBookmarkedQuestions((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(questionId)) {
        newSet.delete(questionId)
      } else {
        newSet.add(questionId)
      }
      return newSet
    })
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Question Bank
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
              <Button size="sm" onClick={onGenerate} disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate from Resume
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
              >
                <option value="all">All Categories</option>
                <option value="technical">Technical</option>
                <option value="behavioral">Behavioral</option>
                <option value="situational">Situational</option>
              </select>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {filteredQuestions.length} questions found
        </p>
        {bookmarkedQuestions.size > 0 && (
          <Badge variant="secondary">
            <BookmarkCheck className="mr-1 h-3 w-3" />
            {bookmarkedQuestions.size} bookmarked
          </Badge>
        )}
      </div>

      <div className="space-y-4">
        {filteredQuestions.map((question) => (
          <QuestionCard
            key={question.id}
            question={question}
            onBookmark={handleBookmark}
            isBookmarked={bookmarkedQuestions.has(question.id)}
            showHint
            showModelAnswer
          />
        ))}
      </div>

      {filteredQuestions.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Search className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500">No questions match your filters</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => { setSearchQuery(''); setCategoryFilter('all'); setDifficultyFilter('all'); }}
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
