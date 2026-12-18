'use client'

import * as React from 'react'
import dynamic from 'next/dynamic'
import { useResumeStore } from '@/stores/resume-store'
import { PersonalInfoStep } from '@/components/resume/steps/personal-info-step'
import { SummaryStep } from '@/components/resume/steps/summary-step'
import { ExperienceStep } from '@/components/resume/steps/experience-step'
import { EducationStep } from '@/components/resume/steps/education-step'
import { SkillsStep } from '@/components/resume/steps/skills-step'
import { ProjectsStep } from '@/components/resume/steps/projects-step'
import { CertificationsStep } from '@/components/resume/steps/certifications-step'
import { CoverLetterStep } from '@/components/resume/steps/cover-letter-step'
import { BuilderToolbar } from '@/components/resume/toolbar/builder-toolbar'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  BarChart3,
  Sparkles,
  Target,
  GitBranch,
  Mail,
} from 'lucide-react'
import { RESUME_STEPS } from '@/types'
import { CopilotProvider } from '@/components/resume/copilot/copilot-provider'

// Heavy panels - lazy loaded (only compile when tab is opened)
const ATSScorePanel = dynamic(
  () => import('@/components/resume/panels/ats-score-panel').then(m => ({ default: m.ATSScorePanel })),
  { ssr: false, loading: () => <PanelLoader /> }
)
const AISuggestionsPanel = dynamic(
  () => import('@/components/resume/panels/ai-suggestions-panel').then(m => ({ default: m.AISuggestionsPanel })),
  { ssr: false, loading: () => <PanelLoader /> }
)
const JDMatcherPanel = dynamic(
  () => import('@/components/resume/panels/jd-matcher-panel').then(m => ({ default: m.JDMatcherPanel })),
  { ssr: false, loading: () => <PanelLoader /> }
)
const ResumeManager = dynamic(
  () => import('@/components/resume/manager/resume-manager').then(m => ({ default: m.ResumeManager })),
  { ssr: false, loading: () => <PanelLoader /> }
)

// Preview - lazy loaded
const ResumePreview = dynamic(
  () => import('@/components/resume/preview/resume-preview').then(m => ({ default: m.ResumePreview })),
  { ssr: false, loading: () => <PreviewLoader /> }
)

function PanelLoader() {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-foreground" />
    </div>
  )
}

function PreviewLoader() {
  return (
    <div className="flex items-center justify-center bg-background shadow-lg" style={{ minHeight: 600 }}>
      <div className="flex flex-col items-center gap-2">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-foreground" />
        <p className="text-xs text-muted-foreground">Loading preview...</p>
      </div>
    </div>
  )
}

const STEP_COMPONENTS: Record<string, React.FC> = {
  personal: PersonalInfoStep,
  summary: SummaryStep,
  experience: ExperienceStep,
  education: EducationStep,
  skills: SkillsStep,
  projects: ProjectsStep,
  certifications: CertificationsStep,
  'cover-letter': CoverLetterStep,
}

const STEP_ICONS: Record<string, React.ReactNode> = {
  personal: <FileText className="h-4 w-4" />,
  summary: <FileText className="h-4 w-4" />,
  experience: <FileText className="h-4 w-4" />,
  education: <FileText className="h-4 w-4" />,
  skills: <FileText className="h-4 w-4" />,
  projects: <FileText className="h-4 w-4" />,
  certifications: <FileText className="h-4 w-4" />,
  'cover-letter': <Mail className="h-4 w-4" />,
}

function CompletionBar({ percentage }: { percentage: number }) {
  return (
    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-foreground transition-all duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}

function DragHandle({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  return (
    <div
      onMouseDown={onMouseDown}
      className="group flex w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-transparent hover:bg-muted transition-colors"
    >
      <div className="h-8 w-0.5 rounded-full bg-border group-hover:bg-muted-foreground" />
    </div>
  )
}

const A4_WIDTH_PX = 794

export function ResumeBuilder() {
  const { currentResume, activeSection, setActiveSection, resetResume, createResume, sectionCompletion, isLoading } =
    useResumeStore()
  const [showPreview, setShowPreview] = React.useState(true)
  const [leftPanelWidth, setLeftPanelWidth] = React.useState(288)
  const [previewPanelWidth, setPreviewPanelWidth] = React.useState(420)
  const leftPanelRef = React.useRef<HTMLDivElement>(null)
  const previewPanelRef = React.useRef<HTMLDivElement>(null)
  const [initializing, setInitializing] = React.useState(false)

  React.useEffect(() => {
    if (!currentResume && !initializing) {
      setInitializing(true)
      createResume('Untitled Resume').finally(() => setInitializing(false))
    }
  }, [currentResume, createResume, initializing])

  const handleLeftDrag = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startWidth = leftPanelRef.current?.offsetWidth || 288

    const onMove = (ev: MouseEvent) => {
      const delta = ev.clientX - startX
      const newWidth = Math.min(500, Math.max(220, startWidth + delta))
      setLeftPanelWidth(newWidth)
    }
    const onUp = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }, [])

  const handlePreviewDrag = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startWidth = previewPanelRef.current?.offsetWidth || 420

    const onMove = (ev: MouseEvent) => {
      const delta = startX - ev.clientX
      const newWidth = Math.min(900, Math.max(280, startWidth + delta))
      setPreviewPanelWidth(newWidth)
    }
    const onUp = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }, [])

  if (!currentResume) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">Loading resume builder...</p>
        </div>
      </div>
    )
  }

  const currentIndex = RESUME_STEPS.findIndex((s) => s.id === activeSection)
  const isFirstStep = currentIndex === 0
  const isLastStep = currentIndex === RESUME_STEPS.length - 1

  const totalCompletion = Math.round(
    Object.values(sectionCompletion).reduce((a, b) => a + b, 0) / Object.keys(sectionCompletion).length
  )

  const goToNext = () => {
    if (!isLastStep) {
      setActiveSection(RESUME_STEPS[currentIndex + 1].id)
    }
  }

  const goToPrev = () => {
    if (!isFirstStep) {
      setActiveSection(RESUME_STEPS[currentIndex - 1].id)
    }
  }

  const ActiveStep = STEP_COMPONENTS[activeSection]

  // Compute scale: at 794px (A4) scale=1, smaller panels get smaller scale
  const previewContentWidth = previewPanelWidth - 32 // subtract padding
  const previewScale = Math.min(1, Math.max(0.3, previewContentWidth / A4_WIDTH_PX))

  return (
    <CopilotProvider>
    <div className="flex h-[calc(100vh-4rem)] flex-col gap-3">
      <BuilderToolbar />

      <div className="flex flex-1 gap-0 overflow-hidden">
        {/* Left Panel - Nav & Tools */}
        <div
          ref={leftPanelRef}
          className="shrink-0 overflow-y-auto overflow-x-hidden"
          style={{ width: leftPanelWidth }}
        >
          <Tabs defaultValue="steps" className="w-full pr-1">
            <TabsList className="grid w-full grid-cols-5 mb-3">
              <TabsTrigger value="steps" className="text-xs gap-1">
                <FileText className="h-3 w-3" /> Steps
              </TabsTrigger>
              <TabsTrigger value="jd" className="text-xs gap-1">
                <Target className="h-3 w-3" /> JD
              </TabsTrigger>
              <TabsTrigger value="ats" className="text-xs gap-1">
                <BarChart3 className="h-3 w-3" /> ATS
              </TabsTrigger>
              <TabsTrigger value="ai" className="text-xs gap-1">
                <Sparkles className="h-3 w-3" /> AI
              </TabsTrigger>
              <TabsTrigger value="versions" className="text-xs gap-1">
                <GitBranch className="h-3 w-3" /> Ver
              </TabsTrigger>
            </TabsList>

            <TabsContent value="steps" className="mt-0">
              <nav className="space-y-1 rounded-xl border border-border bg-background p-2 shadow-sm">
                {RESUME_STEPS.map((step, index) => {
                  const completion = sectionCompletion[step.id] || 0
                  return (
                    <button
                      key={step.id}
                      onClick={() => setActiveSection(step.id)}
                      className={cn(
                        'group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-all',
                        activeSection === step.id
                          ? 'bg-foreground text-background shadow-sm'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors',
                          activeSection === step.id
                            ? 'bg-background text-foreground'
                            : completion === 100
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-muted text-muted-foreground group-hover:bg-muted/80'
                        )}
                      >
                        {completion === 100 ? (
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          index + 1
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {STEP_ICONS[step.icon]}
                          <span className="truncate">{step.label}</span>
                        </div>
                        {completion > 0 && completion < 100 && (
                          <CompletionBar percentage={completion} />
                        )}
                      </div>
                    </button>
                  )
                })}
              </nav>

              <div className="mt-3 rounded-xl border border-border bg-background p-3 shadow-sm">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Overall Progress</span>
                  <span className={cn(
                    'text-xs font-bold',
                    totalCompletion === 100 ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'
                  )}>
                    {totalCompletion}%
                  </span>
                </div>
                <CompletionBar percentage={totalCompletion} />
                {totalCompletion === 100 && (
                  <p className="mt-2 text-xs text-green-600">Resume complete! Ready to export.</p>
                )}
              </div>

              <div className="mt-3 rounded-xl border border-border bg-background p-3 shadow-sm">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPreview(!showPreview)}
                  className="w-full gap-2"
                >
                  {showPreview ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hide Preview
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Show Preview
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="jd" className="mt-0">
              <div className="rounded-xl border border-border bg-background p-4 shadow-sm">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4" /> Job Description Matcher
                </h3>
                <JDMatcherPanel />
              </div>
            </TabsContent>

            <TabsContent value="ats" className="mt-0">
              <div className="rounded-xl border border-border bg-background p-4 shadow-sm">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" /> ATS Score Analysis
                </h3>
                <ATSScorePanel />
              </div>
            </TabsContent>

            <TabsContent value="ai" className="mt-0">
              <div className="rounded-xl border border-border bg-background p-4 shadow-sm">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Sparkles className="h-4 w-4" /> AI Suggestions
                </h3>
                <AISuggestionsPanel />
              </div>
            </TabsContent>

            <TabsContent value="versions" className="mt-0">
              <div className="rounded-xl border border-border bg-background p-4 shadow-sm">
                <ResumeManager />
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Left Drag Handle */}
        <DragHandle onMouseDown={handleLeftDrag} />

        {/* Main Content Area */}
        <div className="flex flex-1 min-w-0 gap-0 overflow-hidden">
          {/* Form Area */}
          <div className="flex-1 min-w-0 overflow-y-auto rounded-xl border border-border bg-background shadow-sm">
            <div className="p-6">
              {ActiveStep && <ActiveStep />}
            </div>

            <div className="sticky bottom-0 border-t border-border bg-background px-6 py-3">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={goToPrev}
                  disabled={isFirstStep}
                  className="gap-2"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Step {currentIndex + 1} of {RESUME_STEPS.length}
                </span>
                <Button
                  onClick={goToNext}
                  disabled={isLastStep}
                  className="gap-2"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Preview Drag Handle */}
          {showPreview && (
            <DragHandle onMouseDown={handlePreviewDrag} />
          )}

          {/* Preview Panel */}
          {showPreview && (
            <div
              ref={previewPanelRef}
              className="shrink-0 overflow-hidden rounded-xl border border-border bg-muted/30 shadow-sm flex flex-col"
              style={{ width: previewPanelWidth }}
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-2 shrink-0">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Live Preview
                </h4>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-muted-foreground">
                    {Math.round(previewScale * 100)}%
                  </span>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-4">
                <ResumePreview fluid scale={previewScale} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </CopilotProvider>
  )
}
