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
import type { AtsAnalysisResult } from '@/lib/ats-simulator-engine'

interface AtsReportProps {
  result: AtsAnalysisResult
  className?: string
}

export function AtsReport({ result, className }: AtsReportProps) {
  const [activeTab, setActiveTab] = React.useState('overview')

  const passCount = result.sectionScores.filter((s) => s.status === 'pass').length
  const warningCount = result.sectionScores.filter((s) => s.status === 'warning').length
  const failCount = result.sectionScores.filter((s) => s.status === 'fail').length

  const keywordsFound = result.keywords.filter((k) => k.found).length
  const highImportanceFound = result.keywords.filter((k) => k.found && k.importance === 'high').length
  const highImportanceTotal = result.keywords.filter((k) => k.importance === 'high').length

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
              <ScoreGauge score={result.overallScore} label="Overall Score" size="lg" />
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
              {result.sectionScores.map((section, idx) => (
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
                  <p className="text-xs text-gray-500">{section.message}</p>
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
                  {keywordsFound}/{result.keywords.length} found
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">High Importance Keywords</span>
                  <span className="text-sm text-gray-500">{highImportanceFound}/{highImportanceTotal}</span>
                </div>
                <Progress value={highImportanceTotal > 0 ? (highImportanceFound / highImportanceTotal) * 100 : 0} />
              </div>

              <div className="space-y-3">
                {result.keywords.filter(k => k.importance === 'high').slice(0, 20).map((keyword, idx) => (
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
                      <Badge variant="secondary" className="text-xs">{keyword.category}</Badge>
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
              {result.recommendations.map((rec, idx) => (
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
