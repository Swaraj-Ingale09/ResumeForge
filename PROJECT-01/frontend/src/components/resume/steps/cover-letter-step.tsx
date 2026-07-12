'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { useUIStore } from '@/stores/ui-store'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Mail, Sparkles, Copy, Check, Download, Loader2 } from 'lucide-react'
import { api } from '@/lib/api'

const TONE_OPTIONS = [
  { value: 'professional', label: 'Professional' },
  { value: 'enthusiastic', label: 'Enthusiastic' },
  { value: 'confident', label: 'Confident' },
  { value: 'formal', label: 'Formal' },
] as const

export function CoverLetterStep() {
  const { currentResume } = useResumeStore()
  const { addToast } = useUIStore()
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [coverLetter, setCoverLetter] = React.useState('')
  const [jobTitle, setJobTitle] = React.useState('')
  const [companyName, setCompanyName] = React.useState('')
  const [jobDescription, setJobDescription] = React.useState('')
  const [tone, setTone] = React.useState<string>('professional')
  const [copied, setCopied] = React.useState(false)

  if (!currentResume) return null

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      const data = await api.post<{ content: string }>('/analysis/cover-letters/generate/', {
        resume: currentResume.id,
        job_title: jobTitle,
        company_name: companyName,
        job_description: jobDescription,
        tone,
      })
      setCoverLetter(data.content)
      addToast({ title: 'Cover letter generated', variant: 'success' })
    } catch {
      addToast({ title: 'Failed to generate cover letter', variant: 'error' })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(coverLetter)
    setCopied(true)
    addToast({ title: 'Copied to clipboard', variant: 'success' })
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([coverLetter], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cover-letter-${companyName || 'company'}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Cover Letter
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Job Title</label>
              <Input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Senior Software Engineer"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Company Name</label>
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Google"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Tone</label>
            <div className="flex gap-2">
              {TONE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setTone(opt.value)}
                  className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                    tone === opt.value
                      ? 'bg-foreground text-background'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Job Description (Optional)</label>
            <Textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description for a more tailored cover letter..."
              rows={4}
              className="font-mono text-sm"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !jobTitle || !companyName}
            variant="magenta"
            className="gap-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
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

      {coverLetter && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Generated Cover Letter</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5">
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload} className="gap-1.5">
                  <Download className="h-3.5 w-3.5" />
                  Download
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={12}
              className="resize-none font-serif text-sm leading-relaxed"
            />
            <p className="mt-2 text-xs text-gray-500">
              {coverLetter.split(/\s+/).filter(Boolean).length} words
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
