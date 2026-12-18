'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import {
  Globe,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  User,
  Briefcase,
  GraduationCap,
  Award,
  Users,
  FileText,
} from 'lucide-react'

interface SectionScore {
  name: string
  score: number
  maxScore: number
  status: 'complete' | 'incomplete' | 'optimal'
  details: string
}

interface LinkedInAnalysis {
  profileStrength: number
  sections: SectionScore[]
  overallGrade: string
  summary: string
}

interface LinkedInAnalyzerProps {
  onAnalyze?: (url: string) => void
  analysis?: LinkedInAnalysis | null
  isAnalyzing?: boolean
  className?: string
}

const defaultAnalysis: LinkedInAnalysis = {
  profileStrength: 72,
  sections: [
    {
      name: 'Profile Photo',
      score: 10,
      maxScore: 10,
      status: 'optimal',
      details: 'Professional headshot detected',
    },
    {
      name: 'Headline',
      score: 6,
      maxScore: 10,
      status: 'incomplete',
      details: 'Consider adding keywords and value proposition',
    },
    {
      name: 'About Section',
      score: 8,
      maxScore: 10,
      status: 'complete',
      details: 'Good length, could add more metrics',
    },
    {
      name: 'Experience',
      score: 9,
      maxScore: 10,
      status: 'optimal',
      details: 'Well-detailed with achievements',
    },
    {
      name: 'Education',
      score: 7,
      maxScore: 10,
      status: 'complete',
      details: 'Add relevant coursework or activities',
    },
    {
      name: 'Skills',
      score: 5,
      maxScore: 10,
      status: 'incomplete',
      details: 'Only 8 skills listed, recommend 15+',
    },
    {
      name: 'Recommendations',
      score: 4,
      maxScore: 10,
      status: 'incomplete',
      details: 'Only 2 recommendations, aim for 5+',
    },
    {
      name: 'Activity',
      score: 3,
      maxScore: 10,
      status: 'incomplete',
      details: 'Low activity, post more content',
    },
  ],
  overallGrade: 'B',
  summary: 'Your profile is in good shape but has room for improvement in skills and activity.',
}

export function LinkedInAnalyzer({
  onAnalyze,
  analysis,
  isAnalyzing = false,
  className,
}: LinkedInAnalyzerProps) {
  const [profileUrl, setProfileUrl] = React.useState('')
  const [showResults, setShowResults] = React.useState(false)
  const data = analysis || defaultAnalysis

  const handleAnalyze = () => {
    if (profileUrl) {
      onAnalyze?.(profileUrl)
      setShowResults(true)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'optimal':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case 'complete':
        return <CheckCircle2 className="h-4 w-4 text-blue-500" />
      case 'incomplete':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      default:
        return <XCircle className="h-4 w-4 text-red-500" />
    }
  }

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
            <Globe className="h-5 w-5 text-[#0077b5]" />
            LinkedIn Profile Analyzer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Enter LinkedIn profile URL"
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              onClick={handleAnalyze}
              disabled={!profileUrl || isAnalyzing}
            >
              {isAnalyzing ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Analyzing...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  Analyze Profile
                </div>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {(showResults || analysis) && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Profile Strength</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <div className="relative">
                <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke={data.profileStrength >= 75 ? '#22c55e' : data.profileStrength >= 50 ? '#eab308' : '#ef4444'}
                    strokeWidth="10"
                    strokeDasharray={`${(data.profileStrength / 100) * 314} 314`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={cn('text-3xl font-bold', getGradeColor(data.overallGrade))}>
                    {data.overallGrade}
                  </span>
                  <span className="text-sm text-gray-500">{data.profileStrength}%</span>
                </div>
              </div>
              <p className="text-center text-sm text-gray-600">{data.summary}</p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Section Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.sections.map((section, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(section.status)}
                        <span className="font-medium text-sm">{section.name}</span>
                        <Badge variant={section.status === 'optimal' ? 'success' : section.status === 'complete' ? 'secondary' : 'warning'}>
                          {section.score}/{section.maxScore}
                        </Badge>
                      </div>
                    </div>
                    <Progress value={(section.score / section.maxScore) * 100} />
                    <p className="text-xs text-gray-500">{section.details}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
