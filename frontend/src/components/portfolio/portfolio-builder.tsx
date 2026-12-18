'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { PortfolioThemes } from './portfolio-themes'
import { PortfolioPreview } from './portfolio-preview'
import { PortfolioDeploy } from './portfolio-deploy'
import { api } from '@/lib/api'
import { ArrowLeft, ArrowRight, Check, Layout, Palette, Globe, Eye, Loader2 } from 'lucide-react'

interface PortfolioSection {
  id: string
  label: string
  enabled: boolean
  content: string
}

interface PortfolioData {
  resumeId: string
  theme: string
  sections: PortfolioSection[]
}

interface PortfolioBuilderProps {
  resumes?: { id: string; title: string }[]
}

const defaultSections: PortfolioSection[] = [
  { id: 'about', label: 'About', enabled: true, content: 'Full-stack developer passionate about building great products.' },
  { id: 'projects', label: 'Projects', enabled: true, content: '' },
  { id: 'skills', label: 'Skills', enabled: true, content: '' },
  { id: 'experience', label: 'Experience', enabled: true, content: '' },
  { id: 'contact', label: 'Contact', enabled: true, content: '' },
]

export function PortfolioBuilder({ resumes: propResumes }: PortfolioBuilderProps) {
  const [step, setStep] = React.useState(0)
  const [resumes, setResumes] = React.useState(propResumes || [])
  const [isLoadingResumes, setIsLoadingResumes] = React.useState(!propResumes)
  const [portfolio, setPortfolio] = React.useState<PortfolioData>({
    resumeId: '',
    theme: 'minimal',
    sections: defaultSections,
  })
  const [isCreating, setIsCreating] = React.useState(false)

  React.useEffect(() => {
    if (!propResumes) {
      loadResumes()
    }
  }, [])

  async function loadResumes() {
    setIsLoadingResumes(true)
    try {
      const data = await api.get<{ results: Array<{ id: string; title: string }> }>('/resumes/')
      setResumes(data.results.map((r) => ({ id: r.id, title: r.title })))
    } catch {
      setResumes([])
    }
    setIsLoadingResumes(false)
  }

  const steps = [
    { id: 0, label: 'Select Resume', icon: Layout },
    { id: 1, label: 'Choose Theme', icon: Palette },
    { id: 2, label: 'Customize Sections', icon: Eye },
    { id: 3, label: 'Preview & Deploy', icon: Globe },
  ]

  const toggleSection = (id: string) => {
    setPortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      ),
    }))
  }

  const updateSectionContent = (id: string, content: string) => {
    setPortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === id ? { ...s, content } : s
      ),
    }))
  }

  const canProceed = () => {
    if (step === 0) return !!portfolio.resumeId
    return true
  }

  const handleDeploy = async () => {
    setIsCreating(true)
    try {
      const enabledSections = portfolio.sections.filter((s) => s.enabled)
      await api.post('/portfolios/', {
        title: `My Portfolio`,
        template_id: portfolio.theme,
        resume: portfolio.resumeId || null,
        theme: portfolio.theme,
      })
    } catch (err) {
      console.error('Failed to create portfolio:', err)
    }
    setIsCreating(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light tracking-tight">Portfolio Builder</h1>
          <p className="mt-1 text-gray-500">
            Create a stunning portfolio to showcase your work.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((s, i) => (
          <React.Fragment key={s.id}>
            <button
              className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                step === s.id
                  ? 'bg-black text-white'
                  : step > s.id
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-500'
              }`}
              onClick={() => step >= s.id && setStep(s.id)}
            >
              {step > s.id ? (
                <Check className="h-4 w-4" />
              ) : (
                <s.icon className="h-4 w-4" />
              )}
              {s.label}
            </button>
            {i < steps.length - 1 && (
              <div className={`h-px w-8 ${step > s.id ? 'bg-green-300' : 'bg-gray-200'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr,1.5fr]">
        <div className="space-y-4">
          {step === 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Select Resume</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {isLoadingResumes ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : resumes.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">No resumes found. Create one first.</p>
                ) : (
                  resumes.map((resume) => (
                    <button
                      key={resume.id}
                      className={`w-full rounded-lg border p-4 text-left transition-colors ${
                        portfolio.resumeId === resume.id
                          ? 'border-black bg-gray-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setPortfolio((prev) => ({ ...prev, resumeId: resume.id }))}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{resume.title}</span>
                        {portfolio.resumeId === resume.id && (
                          <Check className="h-5 w-5 text-black" />
                        )}
                      </div>
                    </button>
                  ))
                )}
              </CardContent>
            </Card>
          )}

          {step === 1 && (
            <PortfolioThemes
              selected={portfolio.theme}
              onSelect={(theme) => setPortfolio((prev) => ({ ...prev, theme }))}
            />
          )}

          {step === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Customize Sections</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {portfolio.sections.map((section) => (
                  <div key={section.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">{section.label}</label>
                      <button
                        className={`relative h-6 w-11 rounded-full transition-colors ${
                          section.enabled ? 'bg-black' : 'bg-gray-200'
                        }`}
                        onClick={() => toggleSection(section.id)}
                      >
                        <div
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                            section.enabled ? 'left-5.5 translate-x-0' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>
                    {section.enabled && section.id === 'about' && (
                      <Textarea
                        value={section.content}
                        onChange={(e) => updateSectionContent(section.id, e.target.value)}
                        placeholder="Write a brief introduction about yourself..."
                        rows={3}
                      />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {step === 3 && (
            <PortfolioDeploy portfolio={portfolio} />
          )}

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            {step < 3 ? (
              <Button
                onClick={() => setStep((s) => Math.min(3, s + 1))}
                disabled={!canProceed()}
                className="gap-2"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleDeploy}
                disabled={isCreating || !portfolio.resumeId}
                className="gap-2"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deploying...
                  </>
                ) : (
                  <>
                    <Globe className="h-4 w-4" />
                    Deploy Portfolio
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        <div className="sticky top-6">
          <PortfolioPreview
            sections={portfolio.sections.filter((s) => s.enabled)}
            theme={portfolio.theme}
          />
        </div>
      </div>
    </div>
  )
}
