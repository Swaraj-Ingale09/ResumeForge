'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { useUIStore } from '@/stores/ui-store'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, Sparkles, Lightbulb } from 'lucide-react'
import { api } from '@/lib/api'
import { CopilotTrigger } from '@/components/resume/copilot/copilot-trigger'

const SUMMARY_TEMPLATES = [
  'Results-driven [role] with [X] years of experience in [industry/domain]. Proven track record of [achievement]. Skilled in [key skills].',
  'Innovative [role] passionate about [area]. Expert in [technologies/methods]. Seeking to leverage [skills] to [goal].',
  '[role] with deep expertise in [domain]. Demonstrated ability to [achievement]. Adept at [skills] with a focus on [specialization].',
]

export function SummaryStep() {
  const { currentResume, updateSummary } = useResumeStore()
  const { addToast } = useUIStore()
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [hints, setHints] = React.useState('')
  const maxChars = 500

  if (!currentResume) return null

  const handleAIGenerate = async () => {
    setIsGenerating(true)
    try {
      const data = await api.post<{ summary: string }>('/ai/generate-summary/', {
        personal_info: currentResume.personal_info,
        experience: currentResume.experience,
        skills: currentResume.skills,
        hints,
      })
      updateSummary(data.summary)
      addToast({ title: 'Summary generated', variant: 'success' })
    } catch {
      addToast({ title: 'Failed to generate summary', variant: 'error' })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleTemplateClick = (template: string) => {
    updateSummary(template)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Professional Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Hints / Key Points for AI
            </label>
            <Input
              value={hints}
              onChange={(e) => setHints(e.target.value)}
              placeholder="e.g. 5 years of experience, led team of 8, built scalable microservices, AWS certified..."
            />
            <p className="text-xs text-gray-500">
              Optional. Add key achievements, metrics, or context you want the AI to emphasize in your summary.
            </p>
          </div>

          <div className="relative group">
            <CopilotTrigger
              id="summary"
              value={currentResume.summary}
              onValueChange={(val) => {
                if (val.length <= maxChars) updateSummary(val)
              }}
            >
              <Textarea
                value={currentResume.summary}
                onChange={(e) => {
                  if (e.target.value.length <= maxChars) {
                    updateSummary(e.target.value)
                  }
                }}
                placeholder="Write a compelling professional summary that highlights your key qualifications, experience, and career objectives..."
                rows={8}
                className="resize-none pr-16"
              />
            </CopilotTrigger>
            <span
              className={`absolute bottom-3 right-10 text-xs ${
                currentResume.summary.length > maxChars * 0.9
                  ? 'text-red-500'
                  : 'text-gray-400'
              }`}
            >
              {currentResume.summary.length}/{maxChars}
            </span>
          </div>

          <Button
            onClick={handleAIGenerate}
            disabled={isGenerating}
            variant="magenta"
            className="gap-2"
          >
            {isGenerating ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                AI Generate Summary
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lightbulb className="h-4 w-4" />
            Template Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {SUMMARY_TEMPLATES.map((template, index) => (
            <button
              key={index}
              onClick={() => handleTemplateClick(template)}
              className="w-full rounded-lg border border-gray-200 p-4 text-left text-sm text-gray-600 transition-colors hover:border-black hover:bg-gray-50"
            >
              {template}
            </button>
          ))}
          <div className="flex flex-wrap gap-2 pt-2">
            <Badge variant="secondary">ATS-Friendly</Badge>
            <Badge variant="secondary">Keyword Rich</Badge>
            <Badge variant="secondary">Impact Focused</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
