'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { CoverLetterEditor } from './cover-letter-editor'
import { CoverLetterTemplates } from './cover-letter-templates'
import { AiLoading } from '@/components/ai/ai-loading'
import { Sparkles, FileText, User, Briefcase, RefreshCw, AlertTriangle, RotateCcw } from 'lucide-react'

type LetterType = 'internship' | 'fresher' | 'experienced' | 'referral'
type Tone = 'professional' | 'enthusiastic' | 'confident'

interface CoverLetterSection {
  id: string
  type: 'opening' | 'body' | 'closing'
  content: string
}

interface CoverLetterResult {
  sections: CoverLetterSection[]
  fullLetter: string
}

interface CoverLetterGeneratorProps {
  resumes?: Array<{ id: string; title: string }>
  className?: string
}

const letterTypes: Array<{ id: LetterType; label: string; icon: typeof User; description: string }> = [
  { id: 'internship', label: 'Internship', icon: User, description: 'Entry-level positions' },
  { id: 'fresher', label: 'Fresher', icon: Briefcase, description: 'Recent graduates' },
  { id: 'experienced', label: 'Experienced', icon: Briefcase, description: 'Mid to senior roles' },
  { id: 'referral', label: 'Referral', icon: User, description: 'Employee referral' },
]

const tones: Array<{ id: Tone; label: string; description: string }> = [
  { id: 'professional', label: 'Professional', description: 'Formal and polished' },
  { id: 'enthusiastic', label: 'Enthusiastic', description: 'Show excitement' },
  { id: 'confident', label: 'Confident', description: 'Assertive and direct' },
]

export function CoverLetterGenerator({
  resumes = [],
  className,
}: CoverLetterGeneratorProps) {
  const [selectedResumeId, setSelectedResumeId] = React.useState('')
  const [letterType, setLetterType] = React.useState<LetterType>('experienced')
  const [tone, setTone] = React.useState<Tone>('professional')
  const [template, setTemplate] = React.useState('standard-professional')
  const [jobDescription, setJobDescription] = React.useState('')
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [result, setResult] = React.useState<CoverLetterResult | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const handleGenerate = async () => {
    if (!selectedResumeId || !jobDescription) return

    setIsGenerating(true)
    setError(null)

    try {
      const response = await api.postWithRetry<CoverLetterResult>('/analysis/cover-letters/generate/', {
        resume: selectedResumeId,
        job_title: jobDescription.split('\n')[0] || 'Position',
        company_name: 'Company',
        job_description: jobDescription,
        tone,
      })
      setResult(response)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Generation failed'
      if (msg.includes('429') || msg.includes('rate limit')) {
        setError('Rate limit exceeded. Please wait a moment and try again.')
      } else if (msg.includes('503') || msg.includes('502')) {
        setError('AI service is temporarily busy. Please try again in a moment.')
      } else {
        setError(msg)
      }
    } finally {
      setIsGenerating(false)
    }
  }

  const handleUpdateSection = (id: string, content: string) => {
    if (!result) return
    setResult({
      ...result,
      sections: result.sections.map((s) =>
        s.id === id ? { ...s, content } : s
      ),
    })
  }

  const handleRegenerateSection = async (id: string) => {
    if (!result || !selectedResumeId) return
    const section = result.sections.find((s) => s.id === id)
    if (!section) return

    try {
      const response = await api.postWithRetry<CoverLetterResult>('/analysis/cover-letters/generate/', {
        resume: selectedResumeId,
        job_title: jobDescription.split('\n')[0] || 'Position',
        company_name: 'Company',
        job_description: jobDescription,
        tone,
      })
      const newSection = response.sections.find((s) => s.type === section.type)
      if (newSection) {
        setResult({
          ...result,
          sections: result.sections.map((s) =>
            s.id === id ? { ...s, content: newSection.content } : s
          ),
        })
      }
    } catch {
      // Silently handle regeneration failure
    }
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <CardTitle>Cover Letter Generator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {resumes.length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Resume</label>
              <div className="flex flex-wrap gap-2">
                {resumes.map((resume) => (
                  <Button
                    key={resume.id}
                    variant={selectedResumeId === resume.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedResumeId(resume.id)}
                    className="rounded-full"
                  >
                    <FileText className="mr-1.5 h-3.5 w-3.5" />
                    {resume.title}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">Letter Type</label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {letterTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setLetterType(type.id)}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all',
                    letterType === type.id
                      ? 'border-black bg-gray-50'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  <type.icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{type.label}</span>
                  <span className="text-xs text-gray-500">{type.description}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Tone</label>
            <div className="flex gap-2">
              {tones.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTone(t.id)}
                  className={cn(
                    'flex-1 rounded-full px-4 py-2 text-sm font-medium transition-all',
                    tone === t.id
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Job Description</label>
            <Textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description to tailor your cover letter..."
              rows={6}
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !selectedResumeId || !jobDescription}
            className="gap-2"
            size="lg"
          >
            {isGenerating ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Cover Letter
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {isGenerating && (
        <Card>
          <CardContent className="p-8">
            <AiLoading message="Crafting your cover letter..." onCancel={() => setIsGenerating(false)} />
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-amber-800 font-medium">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 gap-1.5"
                  onClick={handleGenerate}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {result && !isGenerating && (
        <Tabs defaultValue="editor">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="editor">Editor</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="editor">
            <CoverLetterEditor
              sections={result.sections}
              onUpdate={handleUpdateSection}
              onRegenerate={handleRegenerateSection}
              onRegenerateAll={handleGenerate}
            />
          </TabsContent>

          <TabsContent value="templates">
            <CoverLetterTemplates
              selectedTemplate={template}
              onSelect={setTemplate}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
