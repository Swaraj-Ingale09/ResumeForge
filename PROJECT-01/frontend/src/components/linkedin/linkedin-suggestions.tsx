'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Lightbulb,
  Sparkles,
  Target,
  Users,
  TrendingUp,
  Zap,
  ArrowRight,
  Copy,
  Check,
  FileText,
  Briefcase,
} from 'lucide-react'

interface Suggestion {
  id: string
  category: 'headline' | 'about' | 'experience' | 'skills' | 'connections' | 'content'
  title: string
  description: string
  currentExample?: string
  suggestedExample: string
  priority: 'high' | 'medium' | 'low'
  impact: string
}

interface LinkedInSuggestionsProps {
  suggestions?: Suggestion[]
  onApply?: (suggestionId: string) => void
  className?: string
}

const defaultSuggestions: Suggestion[] = [
  {
    id: '1',
    category: 'headline',
    title: 'Add Value Proposition to Headline',
    description: 'Your headline is just your job title. Add what you do and for whom.',
    currentExample: 'Software Engineer at TechCorp',
    suggestedExample: 'Software Engineer | Building Scalable Systems | React & Node.js Expert | Helping startups scale to millions of users',
    priority: 'high',
    impact: '+40% profile views',
  },
  {
    id: '2',
    category: 'about',
    title: 'Start with a Hook',
    description: 'Open your About section with a compelling hook instead of "I am a..."',
    currentExample: 'I am a software engineer with 5 years of experience...',
    suggestedExample: "I've built systems that serve 10M+ users daily. I turn complex problems into elegant solutions.\n\nHere's what I bring to the table:",
    priority: 'high',
    impact: '+60% recruiter engagement',
  },
  {
    id: '3',
    category: 'experience',
    title: 'Quantify Your Achievements',
    description: 'Add metrics and numbers to your experience bullets.',
    currentExample: 'Improved application performance',
    suggestedExample: 'Optimized React rendering pipeline, reducing load time by 40% and improving Core Web Vitals score from 45 to 92',
    priority: 'high',
    impact: '+35% interview callbacks',
  },
  {
    id: '4',
    category: 'skills',
    title: 'Add More Relevant Skills',
    description: 'You have fewer than 15 skills. Add industry-relevant keywords.',
    suggestedExample: 'Add skills like: React, TypeScript, Node.js, AWS, Docker, GraphQL, PostgreSQL, Redis, CI/CD, Agile',
    priority: 'medium',
    impact: '+50% search appearances',
  },
  {
    id: '5',
    category: 'connections',
    title: 'Grow Your Network Strategically',
    description: 'Connect with 10+ people weekly in your target industry.',
    suggestedExample: 'Send personalized connection requests to hiring managers, recruiters, and peers at target companies.',
    priority: 'medium',
    impact: '+25% inbound opportunities',
  },
  {
    id: '6',
    category: 'content',
    title: 'Post Industry Insights Weekly',
    description: 'Share your expertise through regular posts to build authority.',
    suggestedExample: 'Share technical insights, project learnings, or industry trends. Post 2-3 times per week.',
    priority: 'low',
    impact: '+70% profile visibility',
  },
]

export function LinkedInSuggestions({
  suggestions = defaultSuggestions,
  onApply,
  className,
}: LinkedInSuggestionsProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [activeCategory, setActiveCategory] = React.useState<string>('all')

  const categories = [
    { id: 'all', label: 'All', icon: Sparkles },
    { id: 'headline', label: 'Headline', icon: Target },
    { id: 'about', label: 'About', icon: FileText },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'skills', label: 'Skills', icon: Zap },
    { id: 'connections', label: 'Connections', icon: Users },
    { id: 'content', label: 'Content', icon: TrendingUp },
  ]

  const filteredSuggestions = activeCategory === 'all'
    ? suggestions
    : suggestions.filter((s) => s.category === activeCategory)

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive'
      case 'medium': return 'warning'
      default: return 'secondary'
    }
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            Optimization Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                variant={activeCategory === cat.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveCategory(cat.id)}
                className="gap-1.5"
              >
                <cat.icon className="h-3.5 w-3.5" />
                {cat.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {filteredSuggestions.map((suggestion) => (
          <Card key={suggestion.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="border-l-4 border-black p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{suggestion.title}</h3>
                      <Badge variant={getPriorityColor(suggestion.priority)}>
                        {suggestion.priority}
                      </Badge>
                      <Badge variant="success">{suggestion.impact}</Badge>
                    </div>
                    <p className="text-sm text-gray-600">{suggestion.description}</p>

                    {suggestion.currentExample && (
                      <div className="rounded-lg bg-red-50 p-3">
                        <p className="text-xs font-medium text-red-600 mb-1">Current:</p>
                        <p className="text-sm text-red-700 line-through">{suggestion.currentExample}</p>
                      </div>
                    )}

                    <div className="rounded-lg bg-green-50 p-3">
                      <p className="text-xs font-medium text-green-600 mb-1">Suggested:</p>
                      <p className="text-sm text-green-700">{suggestion.suggestedExample}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCopy(suggestion.suggestedExample, suggestion.id)}
                    >
                      {copiedId === suggestion.id ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onApply?.(suggestion.id)}
                    >
                      Apply
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
