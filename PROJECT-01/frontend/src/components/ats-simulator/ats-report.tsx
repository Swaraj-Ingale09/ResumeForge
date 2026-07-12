'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScoreGauge } from '@/components/ai/score-gauge'
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Lightbulb,
  ArrowRight,
  Zap,
} from 'lucide-react'

interface SectionScore {
  name: string
  score: number
  status: 'pass' | 'warning' | 'fail'
  message: string
  suggestion: string
}

interface KeywordResult {
  keyword: string
  found: boolean
  count: number
  importance: 'high' | 'medium' | 'low'
}

interface AtsReportProps {
  className?: string
}

const defaultSectionScores: SectionScore[] = [
  { name: 'Contact Info', score: 90, status: 'pass', message: 'All contact fields detected', suggestion: 'Add portfolio link' },
  { name: 'Professional Summary', score: 75, status: 'warning', message: 'Summary detected but too short', suggestion: 'Expand to 3-4 sentences' },
  { name: 'Work Experience', score: 85, status: 'pass', message: 'Experience well structured', suggestion: 'Add more quantifiable achievements' },
  { name: 'Education', score: 80, status: 'pass', message: 'Education section present', suggestion: 'Consider adding relevant coursework' },
  { name: 'Skills', score: 60, status: 'warning', message: 'Only 8 skills detected', suggestion: 'Add 15+ relevant skills' },
  { name: 'Projects', score: 0, status: 'fail', message: 'Projects section not found', suggestion: 'Add a projects section' },
]

const defaultKeywords: KeywordResult[] = [
  { keyword: 'JavaScript', found: true, count: 5, importance: 'high' },
  { keyword: 'React', found: true, count: 3, importance: 'high' },
  { keyword: 'Node.js', found: true, count: 2, importance: 'high' },
  { keyword: 'TypeScript', found: false, count: 0, importance: 'high' },
  { keyword: 'AWS', found: true, count: 1, importance: 'medium' },
  { keyword: 'Docker', found: false, count: 0, importance: 'medium' },
  { keyword: 'Git', found: true, count: 2, importance: 'medium' },
  { keyword: 'Agile', found: false, count: 0, importance: 'low' },
]

export function AtsReport({ className }: AtsReportProps) {
  const [activeTab, setActiveTab] = React.useState('overview')

  const overallScore = Math.round(
    defaultSectionScores.reduce((acc, s) => acc + s.score, 0) / defaultSectionScores.length
  )

  const passCount = defaultSectionScores.filter((s) => s.status === 'pass').length
  const warningCount = defaultSectionScores.filter((s) => s.status === 'warning').length
  const failCount = defaultSectionScores.filter((s) => s.status === 'fail').length

  const keywordsFound = defaultKeywords.filter((k) => k.found).length
  const highImportanceFound = defaultKeywords.filter((k) => k.found && k.importance === 'high').length
  const highImportanceTotal = defaultKeywords.filter((k) => k.importance === 'high').length

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            ATS Compatibility Report
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
            <div className="flex flex-col items-center">
              <ScoreGauge score={overallScore} label="Overall Score" size="lg" />
            </div>

            <div className="flex-1 grid gap-4 md:grid-cols-3 w-full">
              <div className="rounded-lg bg-green-50 p-4 text-center">
                <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-green-600">{passCount}</p>
                <p className="text-sm text-green-600">Passed</p>
              </div>
              <div className="rounded-lg bg-yellow-50 p-4 text-center">
                <AlertTriangle className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-yellow-600">{warningCount}</p>
                <p className="text-sm text-yellow-600">Warnings</p>
              </div>
              <div className="rounded-lg bg-red-50 p-4 text-center">
                <XCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-red-600">{failCount}</p>
                <p className="text-sm text-red-600">Failed</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="sections">Section Scores</TabsTrigger>
          <TabsTrigger value="keywords">Keyword Analysis</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="sections" className="mt-6">
          <Card>
            <CardContent className="p-6 space-y-4">
              {defaultSectionScores.map((section, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {section.status === 'pass' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                      {section.status === 'warning' && <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                      {section.status === 'fail' && <XCircle className="h-4 w-4 text-red-500" />}
                      <span className="font-medium text-sm">{section.name}</span>
                    </div>
                    <Badge variant={section.status === 'pass' ? 'success' : section.status === 'warning' ? 'warning' : 'destructive'}>
                      {section.score}%
                    </Badge>
                  </div>
                  <Progress value={section.score} />
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <Lightbulb className="h-4 w-4 shrink-0 text-blue-500 mt-0.5" />
                    {section.suggestion}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="keywords" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Keyword Analysis</span>
                <Badge variant="outline">
                  {keywordsFound}/{defaultKeywords.length} found
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">High Importance Keywords</span>
                  <span className="text-sm text-gray-500">{highImportanceFound}/{highImportanceTotal}</span>
                </div>
                <Progress value={(highImportanceFound / highImportanceTotal) * 100} />
              </div>

              <div className="space-y-3">
                {defaultKeywords.map((keyword, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'flex items-center justify-between rounded-lg border p-3',
                      keyword.found ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {keyword.found ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span className="font-medium">{keyword.keyword}</span>
                      <Badge variant={keyword.importance === 'high' ? 'destructive' : keyword.importance === 'medium' ? 'warning' : 'secondary'}>
                        {keyword.importance}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-500">
                      {keyword.found ? `Found ${keyword.count}x` : 'Not found'}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Recommendations for Improvement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { priority: 'high', text: 'Add missing high-importance keywords: TypeScript, Docker', impact: '+15% ATS score' },
                { priority: 'high', text: 'Add a Projects section with 2-3 relevant projects', impact: '+10% completeness' },
                { priority: 'medium', text: 'Expand your skills section to 15+ skills', impact: '+8% keyword matching' },
                { priority: 'medium', text: 'Add more quantifiable achievements to experience', impact: '+5% impact score' },
                { priority: 'low', text: 'Consider adding certifications section', impact: '+3% credibility' },
              ].map((rec, idx) => (
                <div key={idx} className="flex items-start gap-4 rounded-lg border p-4">
                  <Badge variant={rec.priority === 'high' ? 'destructive' : rec.priority === 'medium' ? 'warning' : 'secondary'}>
                    {rec.priority}
                  </Badge>
                  <div className="flex-1">
                    <p className="font-medium">{rec.text}</p>
                    <p className="text-sm text-green-600 mt-1">
                      <Zap className="inline h-3 w-3 mr-1" />
                      {rec.impact}
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
