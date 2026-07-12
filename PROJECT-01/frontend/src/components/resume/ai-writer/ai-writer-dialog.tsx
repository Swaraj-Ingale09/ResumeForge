'use client'

import React, { useState } from 'react'
import { useResumeStore } from '@/stores/resume-store'
import {
  generateResumeFromInput,
  type AIWriterInput,
  type AIWriterResult,
} from '@/lib/ai-writer'
import { api } from '@/lib/api'
import { getAllRoles } from '@/lib/role-suggestions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Sparkles,
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  ChevronRight,
  ChevronLeft,
  Check,
  Loader2,
  Zap,
  RotateCcw,
} from 'lucide-react'

const STEPS = [
  { title: 'Basics', icon: User, description: 'Your name and target role' },
  { title: 'Experience', icon: Briefcase, description: 'Work history' },
  { title: 'Skills', icon: Wrench, description: 'Your skills & education' },
  { title: 'Achievements', icon: Zap, description: 'Key wins (optional)' },
  { title: 'Generate', icon: Sparkles, description: 'AI creates your resume' },
]

const ROLE_LIST = getAllRoles()

function ConfidenceBar({ value }: { value: number }) {
  const color =
    value >= 80 ? 'bg-emerald-500' : value >= 50 ? 'bg-amber-500' : 'bg-red-400'
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
        <div
          className={cn('h-full rounded-full transition-all duration-500', color)}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs tabular-nums text-gray-500">{value}%</span>
    </div>
  )
}

export function AIWriterDialog() {
  const { currentResume, setCurrentResume, updateResume } = useResumeStore()
  const [step, setStep] = useState(0)
  const [input, setInput] = useState<AIWriterInput>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [result, setResult] = useState<AIWriterResult | null>(null)
  const [selectedSummaryIdx, setSelectedSummaryIdx] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

  const update = (patch: Partial<AIWriterInput>) =>
    setInput((prev) => ({ ...prev, ...patch }))

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      // Try real AI backend first
      const backendResult = await api.post<{
        summary: string
        experience: Array<{
          position: string
          company: string
          location: string
          start_date: string
          end_date: string | null
          is_current: boolean
          description: string
          highlights: string[]
        }>
        education: Array<{
          institution: string
          degree: string
          field_of_study: string
          start_date: string
          end_date: string
          gpa: string
        }>
        skills: Array<{ name: string; category: string; proficiency: string }>
        projects: Array<{
          name: string
          description: string
          url: string
          github_url: string
          technologies: string[]
          highlights: string[]
        }>
      }>('/ai/generate-resume-content/', {
        name: input.name || 'Professional',
        target_role: input.role || 'Software Engineer',
        industry: input.industry || '',
        years_experience: input.yearsExperience || '',
        skills: input.skills || [],
        experience_text: input.companyHistory || '',
        education_text: input.education || '',
        about_me: input.aboutMe || '',
      })

      // Transform backend result into AIWriterResult format
      const generated: AIWriterResult = {
        resume: {
          personal_info: {
            first_name: input.name?.split(' ')[0] || '',
            last_name: input.name?.split(' ').slice(1).join(' ') || '',
            email: input.email || '',
            professional_title: input.role || '',
          },
          summary: backendResult.summary || '',
          experience: backendResult.experience || [],
          education: backendResult.education || [],
          skills: backendResult.skills || [],
          projects: backendResult.projects || [],
        },
        confidence: 85,
      }

      setResult(generated)
      setSelectedSummaryIdx(0)
      setStep(4)
    } catch {
      // Fallback to client-side generation if backend fails
      const generated = generateResumeFromInput(input)
      setResult(generated)
      setSelectedSummaryIdx(0)
      setStep(4)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleApplyToResume = () => {
    if (!result) return

    if (!currentResume) {
      setCurrentResume({
        id: crypto.randomUUID(),
        user_id: '',
        title: input.role ? `${input.role} Resume` : 'AI Generated Resume',
        template: 'modern',
        personal_info: result.resume.personal_info!,
        summary: result.resume.summary || '',
        experience: result.resume.experience || [],
        education: result.resume.education || [],
        skills: result.resume.skills || [],
        projects: result.resume.projects || [],
        certifications: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
    } else {
      updateResume({
        personal_info: {
          ...currentResume.personal_info,
          ...result.resume.personal_info,
        },
        summary: result.resume.summary || currentResume.summary,
        experience: result.resume.experience?.length
          ? result.resume.experience
          : currentResume.experience,
        education: result.resume.education?.length
          ? result.resume.education
          : currentResume.education,
        skills: result.resume.skills?.length
          ? result.resume.skills
          : currentResume.skills,
        projects: result.resume.projects?.length
          ? result.resume.projects
          : currentResume.projects,
      })
    }
    setIsOpen(false)
  }

  const handleSelectSummary = (idx: number) => {
    if (!result) return
    setSelectedSummaryIdx(idx)
    setResult({
      ...result,
      resume: { ...result.resume, summary: result.sections.summary.options[idx] },
    })
  }

  const canGoBack = step > 0
  const canGoNext = step < 4

  const isNextDisabled = () => {
    if (step === 0) return !input.name?.trim()
    return false
  }

  const handleRegenerateSection = (section: string) => {
    if (!result) return
    const regenerated = generateResumeFromInput(input)
    switch (section) {
      case 'summary':
        setResult({
          ...result,
          sections: { ...result.sections, summary: regenerated.sections.summary },
          resume: { ...result.resume, summary: regenerated.resume.summary },
        })
        break
      case 'experience':
        setResult({
          ...result,
          sections: { ...result.sections, experience: regenerated.sections.experience },
          resume: { ...result.resume, experience: regenerated.resume.experience },
        })
        break
      case 'skills':
        setResult({
          ...result,
          sections: { ...result.sections, skills: regenerated.sections.skills },
          resume: { ...result.resume, skills: regenerated.resume.skills },
        })
        break
    }
  }

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700"
      >
        <Sparkles className="h-4 w-4" />
        AI Resume Writer
      </Button>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />
      <div className="relative z-50 flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-gray-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">AI Resume Writer</h2>
              <p className="text-xs text-gray-500">Build your resume in 2 minutes</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <span className="sr-only">Close</span>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-2 border-b border-gray-100 px-6 py-3">
          {STEPS.map((s, i) => {
            const Icon = s.icon
            const isActive = i === step
            const isDone = i < step
            return (
              <div key={s.title} className="flex items-center gap-2">
                <button
                  onClick={() => i < step && setStep(i)}
                  disabled={i > step}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all',
                    isActive && 'bg-black text-white shadow-md',
                    isDone && 'bg-emerald-100 text-emerald-700',
                    !isActive && !isDone && 'bg-gray-100 text-gray-400',
                    i < step && 'cursor-pointer hover:bg-emerald-200',
                    i > step && 'cursor-not-allowed'
                  )}
                >
                  {isDone ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </button>
                {i < STEPS.length - 1 && (
                  <div
                    className={cn(
                      'hidden h-px w-4 sm:block',
                      i < step ? 'bg-emerald-300' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            )
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">Your Name</h3>
                <p className="mb-2 text-xs text-gray-500">So we can personalize your resume</p>
                <Input
                  placeholder="e.g. Alex Johnson"
                  value={input.name || ''}
                  onChange={(e) => update({ name: e.target.value })}
                />
              </div>
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">Email</h3>
                <Input
                  type="email"
                  placeholder="alex@example.com"
                  value={input.email || ''}
                  onChange={(e) => update({ email: e.target.value })}
                />
              </div>
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">Target Role</h3>
                <p className="mb-2 text-xs text-gray-500">What role are you applying for?</p>
                <div className="relative">
                  <Input
                    placeholder="e.g. Software Engineer"
                    value={input.role || ''}
                    onChange={(e) => update({ role: e.target.value })}
                    list="role-suggestions"
                  />
                  <datalist id="role-suggestions">
                    {ROLE_LIST.map((r) => (
                      <option key={r} value={r} />
                    ))}
                  </datalist>
                </div>
              </div>
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">Industry</h3>
                <Input
                  placeholder="e.g. Technology, Healthcare, Finance"
                  value={input.industry || ''}
                  onChange={(e) => update({ industry: e.target.value })}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">Years of Experience</h3>
                <Input
                  type="number"
                  min={0}
                  max={50}
                  placeholder="e.g. 5"
                  value={input.yearsOfExperience ?? ''}
                  onChange={(e) =>
                    update({ yearsOfExperience: e.target.value ? Number(e.target.value) : undefined })
                  }
                />
              </div>
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">Company History</h3>
                <p className="mb-2 text-xs text-gray-500">
                  List your roles like: Google SWE 2020-2023, Meta Senior SWE 2023-present
                </p>
                <Textarea
                  placeholder={'Google Software Engineer 2020-2023\nMeta Senior Software Engineer 2023-present'}
                  rows={4}
                  value={input.companyHistory || ''}
                  onChange={(e) => update({ companyHistory: e.target.value })}
                />
              </div>
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">LinkedIn URL</h3>
                <Input
                  placeholder="https://linkedin.com/in/yourprofile"
                  value={input.linkedinUrl || ''}
                  onChange={(e) => update({ linkedinUrl: e.target.value })}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">Skills</h3>
                <p className="mb-2 text-xs text-gray-500">Comma-separated list</p>
                <Textarea
                  placeholder="React, TypeScript, Python, Docker, AWS, Git"
                  rows={3}
                  value={input.skills || ''}
                  onChange={(e) => update({ skills: e.target.value })}
                />
              </div>
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">Education</h3>
                <p className="mb-2 text-xs text-gray-500">
                  e.g. MIT BS Computer Science 2018
                </p>
                <Textarea
                  placeholder={"MIT BS Computer Science 2018\nStanford MS Computer Science 2020"}
                  rows={3}
                  value={input.education || ''}
                  onChange={(e) => update({ education: e.target.value })}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">Key Achievements</h3>
                <p className="mb-2 text-xs text-gray-500">
                  Comma-separated achievements with numbers (optional but recommended)
                </p>
                <Textarea
                  placeholder={"Increased revenue 40%, Led team of 8 engineers\nReduced load time by 60%, Shipped 3 major features"}
                  rows={4}
                  value={input.keyAchievements || ''}
                  onChange={(e) => update({ keyAchievements: e.target.value })}
                />
              </div>
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">About Me</h3>
                <p className="mb-2 text-xs text-gray-500">
                  Brief summary of who you are (optional, helps personalize your summary)
                </p>
                <Textarea
                  placeholder="Passionate full-stack engineer who loves building products that make a difference..."
                  rows={3}
                  value={input.aboutMe || ''}
                  onChange={(e) => update({ aboutMe: e.target.value })}
                />
              </div>
            </div>
          )}

          {step === 4 && result && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Your Generated Resume</h3>
                  <p className="text-xs text-gray-500">Review and regenerate individual sections</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">Overall confidence:</span>
                  <ConfidenceBar value={result.confidence} />
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-semibold text-gray-900">Personal Info</span>
                    </div>
                    <ConfidenceBar value={result.sections.personalInfo.confidence} />
                  </div>
                  <p className="text-xs text-gray-600">
                    {result.resume.personal_info?.first_name}{' '}
                    {result.resume.personal_info?.last_name}
                    {result.resume.personal_info?.email &&
                      ` · ${result.resume.personal_info.email}`}
                    {result.resume.personal_info?.professional_title &&
                      ` · ${result.resume.personal_info.professional_title}`}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-semibold text-gray-900">Summary</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRegenerateSection('summary')}
                        className="rounded-md p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                        title="Regenerate"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <ConfidenceBar value={result.sections.summary.confidence} />
                    </div>
                  </div>
                  {result.sections.summary.options.length > 1 && (
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {result.sections.summary.options.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSelectSummary(idx)}
                          className={cn(
                            'rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors',
                            idx === selectedSummaryIdx
                              ? 'bg-black text-white'
                              : 'bg-white text-gray-600 hover:bg-gray-200'
                          )}
                        >
                          Option {idx + 1}
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="text-xs leading-relaxed text-gray-600">
                    {result.resume.summary}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-semibold text-gray-900">Experience</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRegenerateSection('experience')}
                        className="rounded-md p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                        title="Regenerate"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <ConfidenceBar value={result.sections.experience.confidence} />
                    </div>
                  </div>
                  {result.sections.experience.entries.length === 0 ? (
                    <p className="text-xs italic text-gray-400">No experience provided</p>
                  ) : (
                    <div className="space-y-3">
                      {result.sections.experience.entries.map((exp) => (
                        <div key={exp.id} className="text-xs">
                          <p className="font-semibold text-gray-800">
                            {exp.position} · {exp.company}
                          </p>
                          <p className="text-gray-500">
                            {exp.start_date && `${exp.start_date}`}
                            {exp.start_date && (exp.end_date || exp.is_current) && ' – '}
                            {exp.is_current ? 'Present' : exp.end_date}
                          </p>
                          {exp.highlights.length > 0 && (
                            <ul className="mt-1 space-y-0.5 pl-3">
                              {exp.highlights.map((h, i) => (
                                <li key={i} className="list-disc text-gray-600">
                                  {h}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-semibold text-gray-900">Education</span>
                    </div>
                    <ConfidenceBar value={result.sections.education.confidence} />
                  </div>
                  {result.sections.education.entries.length === 0 ? (
                    <p className="text-xs italic text-gray-400">No education provided</p>
                  ) : (
                    <div className="space-y-2">
                      {result.sections.education.entries.map((edu) => (
                        <div key={edu.id} className="text-xs">
                          <p className="font-semibold text-gray-800">
                            {edu.degree} {edu.field_of_study && `in ${edu.field_of_study}`}
                          </p>
                          <p className="text-gray-600">{edu.institution}</p>
                          {edu.end_date && (
                            <p className="text-gray-500">
                              Graduated {edu.end_date}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-semibold text-gray-900">Skills</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRegenerateSection('skills')}
                        className="rounded-md p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                        title="Regenerate"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <ConfidenceBar value={result.sections.skills.confidence} />
                    </div>
                  </div>
                  {result.sections.skills.entries.length === 0 ? (
                    <p className="text-xs italic text-gray-400">No skills provided</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {result.sections.skills.entries.map((skill) => (
                        <Badge
                          key={skill.id}
                          variant="secondary"
                          className="text-[10px] font-normal"
                        >
                          {skill.name}
                          <span className="ml-1 text-gray-400">· {skill.category}</span>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {result.suggestions.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <h4 className="mb-1.5 text-xs font-bold text-amber-800">Suggestions</h4>
                  <ul className="space-y-1">
                    {result.suggestions.map((s, i) => (
                      <li key={i} className="text-xs text-amber-700">
                        · {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {isGenerating && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <div className="absolute inset-0 animate-ping rounded-full bg-violet-400 opacity-20" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-500">
                  <Sparkles className="h-7 w-7 text-white" />
                </div>
              </div>
              <p className="mt-4 text-sm font-medium text-gray-700">
                Crafting your resume...
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Analyzing your input and generating content
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <Button
            variant="outline"
            disabled={!canGoBack || isGenerating}
            onClick={() => setStep((s) => s - 1)}
            className="gap-1.5"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>

          <div className="flex gap-2">
            {step < 4 ? (
              <Button
                disabled={isNextDisabled() || isGenerating}
                onClick={() => {
                  if (step === 3) {
                    handleGenerate()
                  } else {
                    setStep((s) => s + 1)
                  }
                }}
                className="gap-1.5 bg-black text-white hover:bg-gray-800"
              >
                {step === 3 ? (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Resume
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            ) : (
              <Button
                onClick={handleApplyToResume}
                className="gap-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700"
              >
                <Check className="h-4 w-4" />
                Apply to My Resume
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
