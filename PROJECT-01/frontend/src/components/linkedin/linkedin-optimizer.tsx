'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { LinkedInAnalyzer } from './linkedin-analyzer'
import { LinkedInSuggestions } from './linkedin-suggestions'
import {
  Wand2,
  Download,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  RotateCcw,
} from 'lucide-react'

interface OptimizedSection {
  id: string
  name: string
  original: string
  optimized: string
  applied: boolean
}

interface LinkedInOptimizerProps {
  className?: string
}

const defaultSections: OptimizedSection[] = [
  {
    id: 'headline',
    name: 'Headline',
    original: 'Software Engineer at TechCorp',
    optimized: 'Senior Software Engineer | React & Node.js Expert | Building Scalable Systems | Helping Teams Ship Faster',
    applied: false,
  },
  {
    id: 'about',
    name: 'About Section',
    original: 'I am a software engineer with 5 years of experience in web development. I have worked with various technologies and frameworks.',
    optimized: "Building systems that serve 10M+ users daily. I turn complex problems into elegant solutions.\n\nWhat I bring:\n• 5+ years building production applications\n• React, Node.js, TypeScript expertise\n• Led teams of 5-10 engineers\n• Reduced deployment time by 60%\n\nCurrently seeking senior roles at mission-driven companies.",
    applied: false,
  },
  {
    id: 'experience',
    name: 'Experience Bullet',
    original: 'Worked on frontend development and improved application performance.',
    optimized: 'Architected React component library used across 12 products, reducing development time by 35% and improving UI consistency',
    applied: false,
  },
]

export function LinkedInOptimizer({ className }: LinkedInOptimizerProps) {
  const [activeTab, setActiveTab] = React.useState('analyze')
  const [sections, setSections] = React.useState(defaultSections)
  const [analysisComplete, setAnalysisComplete] = React.useState(false)

  const handleApplySection = (sectionId: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, applied: true } : s))
    )
  }

  const handleApplyAll = () => {
    setSections((prev) => prev.map((s) => ({ ...s, applied: true })))
  }

  const handleReset = () => {
    setSections(defaultSections)
    setAnalysisComplete(false)
  }

  const appliedCount = sections.filter((s) => s.applied).length

  return (
    <div className={cn('space-y-6', className)}>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start">
          <TabsTrigger value="analyze">
            <Sparkles className="mr-2 h-4 w-4" />
            Analyze Profile
          </TabsTrigger>
          <TabsTrigger value="optimize">
            <Wand2 className="mr-2 h-4 w-4" />
            Before / After
          </TabsTrigger>
          <TabsTrigger value="export">
            <Download className="mr-2 h-4 w-4" />
            Export
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analyze" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <LinkedInAnalyzer
              onAnalyze={() => setAnalysisComplete(true)}
              analysis={analysisComplete ? undefined : null}
            />
            <LinkedInSuggestions />
          </div>
        </TabsContent>

        <TabsContent value="optimize" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Before / After Comparison</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleReset}>
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Reset
                  </Button>
                  <Button size="sm" onClick={handleApplyAll} disabled={appliedCount === sections.length}>
                    Apply All ({appliedCount}/{sections.length})
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {sections.map((section) => (
                <div key={section.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{section.name}</h3>
                    {section.applied ? (
                      <Badge variant="success">
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                        Applied
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleApplySection(section.id)}
                      >
                        Apply
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                      <p className="mb-2 text-xs font-medium text-red-600">BEFORE</p>
                      <p className={cn(
                        "text-sm text-gray-700",
                        section.applied && "line-through opacity-50"
                      )}>
                        {section.original}
                      </p>
                    </div>
                    <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                      <p className="mb-2 text-xs font-medium text-green-600">AFTER</p>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{section.optimized}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="export" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Export Optimized Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Export your optimized LinkedIn content to use directly on your profile.
              </p>
              <div className="flex gap-3">
                <Button>
                  <Download className="mr-2 h-4 w-4" />
                  Copy All to Clipboard
                </Button>
                <Button variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Download as TXT
                </Button>
              </div>
              <div className="rounded-lg border bg-gray-50 p-4">
                {sections.filter((s) => s.applied).map((section) => (
                  <div key={section.id} className="mb-4 last:mb-0">
                    <p className="mb-1 text-xs font-medium text-gray-500">{section.name}</p>
                    <p className="text-sm whitespace-pre-wrap">{section.optimized}</p>
                  </div>
                ))}
                {appliedCount === 0 && (
                  <p className="text-sm text-gray-500 italic">
                    No sections applied yet. Go to the Before/After tab to apply changes.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
