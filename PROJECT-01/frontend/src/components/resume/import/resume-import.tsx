'use client'

import React, { useState, useCallback } from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { parseResumeText, type ParseResult } from '@/lib/resume-parser'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent } from '@/components/ui/card'
import { useDropzone } from 'react-dropzone'
import {
  Upload,
  FileText,
  Check,
  AlertTriangle,
  Loader2,
  Eye,
  X,
  ChevronDown,
  ChevronUp,
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderOpen,
  Award,
  Sparkles,
  FileSearch,
  RefreshCw,
} from 'lucide-react'

interface ResumeImportProps {
  onClose?: () => void
}

type SectionKey = 'personalInfo' | 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'certifications'

interface SectionConfig {
  key: SectionKey
  label: string
  icon: React.ReactNode
}

const SECTIONS: SectionConfig[] = [
  { key: 'personalInfo', label: 'Personal Info', icon: <User className="h-4 w-4" /> },
  { key: 'summary', label: 'Summary', icon: <FileText className="h-4 w-4" /> },
  { key: 'experience', label: 'Experience', icon: <Briefcase className="h-4 w-4" /> },
  { key: 'education', label: 'Education', icon: <GraduationCap className="h-4 w-4" /> },
  { key: 'skills', label: 'Skills', icon: <Wrench className="h-4 w-4" /> },
  { key: 'projects', label: 'Projects', icon: <FolderOpen className="h-4 w-4" /> },
  { key: 'certifications', label: 'Certifications', icon: <Award className="h-4 w-4" /> },
]

function ConfidenceBadge({ confidence }: { confidence: number }) {
  if (confidence >= 0.7) {
    return <Badge className="bg-green-100 text-green-700 border-green-200">High</Badge>
  }
  if (confidence >= 0.4) {
    return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Medium</Badge>
  }
  return <Badge className="bg-red-100 text-red-700 border-red-200">Low</Badge>
}

function PersonalInfoPreview({ info }: { info: Record<string, unknown> }) {
  const pi = info as { first_name?: string; last_name?: string; email?: string; phone?: string; location?: string; professional_title?: string; linkedin_url?: string; github_url?: string }
  return (
    <div className="space-y-1.5 text-sm">
      {pi.first_name && (
        <p><span className="font-medium">Name:</span> {pi.first_name} {pi.last_name || ''}</p>
      )}
      {pi.professional_title && (
        <p><span className="font-medium">Title:</span> {pi.professional_title}</p>
      )}
      {pi.email && <p><span className="font-medium">Email:</span> {pi.email}</p>}
      {pi.phone && <p><span className="font-medium">Phone:</span> {pi.phone}</p>}
      {pi.location && <p><span className="font-medium">Location:</span> {pi.location}</p>}
      {pi.linkedin_url && <p><span className="font-medium">LinkedIn:</span> {pi.linkedin_url}</p>}
      {pi.github_url && <p><span className="font-medium">GitHub:</span> {pi.github_url}</p>}
    </div>
  )
}

function ExperiencePreview({ entries }: { entries: Array<Record<string, unknown>> }) {
  return (
    <div className="space-y-3">
      {entries.map((exp, i) => (
        <div key={i} className="text-sm">
          <p className="font-medium">{(exp.position as string) || 'Untitled Position'}</p>
          <p className="text-gray-600">{(exp.company as string) || ''} {(exp.location as string) ? `— ${exp.location as string}` : ''}</p>
          <p className="text-xs text-gray-400">
            {(exp.start_date as string) || ''} {(exp.end_date as string) ? `– ${exp.end_date as string}` : (exp.is_current as boolean) ? '– Present' : ''}
          </p>
          {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
            <ul className="mt-1 list-disc pl-4 text-xs text-gray-500">
              {(exp.highlights as string[]).slice(0, 3).map((h, j) => <li key={j}>{h}</li>)}
            </ul>
          )}
        </div>
      ))}
    </div>
  )
}

function EducationPreview({ entries }: { entries: Array<Record<string, unknown>> }) {
  return (
    <div className="space-y-3">
      {entries.map((edu, i) => (
        <div key={i} className="text-sm">
          <p className="font-medium">{(edu.degree as string) || ''} {(edu.field_of_study as string) ? `in ${edu.field_of_study as string}` : ''}</p>
          <p className="text-gray-600">{(edu.institution as string) || ''}</p>
          <p className="text-xs text-gray-400">
            {(edu.start_date as string) || ''} {(edu.end_date as string) ? `– ${edu.end_date as string}` : ''}
            {(edu.gpa as string) ? ` | GPA: ${edu.gpa as string}` : ''}
          </p>
        </div>
      ))}
    </div>
  )
}

function SkillsPreview({ entries }: { entries: Array<Record<string, unknown>> }) {
  const categories = entries.reduce<Record<string, string[]>>((acc, skill) => {
    const cat = (skill.category as string) || 'Other'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(skill.name as string)
    return acc
  }, {})

  return (
    <div className="space-y-2">
      {Object.entries(categories).map(([cat, skills]) => (
        <div key={cat}>
          <p className="text-xs font-medium text-gray-500 uppercase">{cat}</p>
          <div className="flex flex-wrap gap-1 mt-1">
            {skills.map((s, i) => (
              <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function ProjectsPreview({ entries }: { entries: Array<Record<string, unknown>> }) {
  return (
    <div className="space-y-3">
      {entries.map((proj, i) => (
        <div key={i} className="text-sm">
          <p className="font-medium">{(proj.name as string) || 'Untitled Project'}</p>
          {typeof proj.description === 'string' && proj.description && <p className="text-gray-600 text-xs">{proj.description}</p>}
          {Array.isArray(proj.technologies) && (proj.technologies as string[]).length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {(proj.technologies as string[]).map((t, j) => (
                <Badge key={j} variant="outline" className="text-xs">{t}</Badge>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function CertificationsPreview({ entries }: { entries: Array<Record<string, unknown>> }) {
  return (
    <div className="space-y-2">
      {entries.map((cert, i) => (
        <div key={i} className="text-sm">
          <p className="font-medium">{(cert.name as string) || 'Untitled Certification'}</p>
          <p className="text-gray-600">{(cert.issuer as string) || ''} {(cert.date_obtained as string) ? `— ${cert.date_obtained as string}` : ''}</p>
        </div>
      ))}
    </div>
  )
}

export function ResumeImport({ onClose }: ResumeImportProps) {
  const { setCurrentResume, currentResume } = useResumeStore()
  const [isParsing, setIsParsing] = useState(false)
  const [parseResult, setParseResult] = useState<ParseResult | null>(null)
  const [rawText, setRawText] = useState('')
  const [fileName, setFileName] = useState('')
  const [acceptedSections, setAcceptedSections] = useState<Record<SectionKey, boolean>>({
    personalInfo: true,
    summary: true,
    experience: true,
    education: true,
    skills: true,
    projects: true,
    certifications: true,
  })
  const [expandedSections, setExpandedSections] = useState<Record<SectionKey, boolean>>({
    personalInfo: false,
    summary: false,
    experience: false,
    education: false,
    skills: false,
    projects: false,
    certifications: false,
  })

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    setIsParsing(true)
    setFileName(file.name)

    try {
      let text = ''

      if (file.type === 'text/plain') {
        text = await file.text()
      } else if (file.name.endsWith('.pdf')) {
        text = await file.text()
      } else if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
        text = await file.text()
      } else {
        text = await file.text()
      }

      setRawText(text)
      const result = parseResumeText(text)
      setParseResult(result)
    } catch (error) {
      console.error('Parse error:', error)
    } finally {
      setIsParsing(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
  })

  const toggleSection = (key: SectionKey) => {
    setAcceptedSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const toggleExpand = (key: SectionKey) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleApply = () => {
    if (!parseResult || !currentResume) return

    const updatedResume = { ...currentResume }

    if (acceptedSections.personalInfo) {
      updatedResume.personal_info = {
        ...currentResume.personal_info,
        ...(parseResult.resume.personal_info || {}),
      }
    }
    if (acceptedSections.summary && parseResult.resume.summary) {
      updatedResume.summary = parseResult.resume.summary
    }
    if (acceptedSections.experience) {
      updatedResume.experience = [
        ...currentResume.experience,
        ...(parseResult.resume.experience || []),
      ]
    }
    if (acceptedSections.education) {
      updatedResume.education = [
        ...currentResume.education,
        ...(parseResult.resume.education || []),
      ]
    }
    if (acceptedSections.skills) {
      updatedResume.skills = [
        ...currentResume.skills,
        ...(parseResult.resume.skills || []),
      ]
    }
    if (acceptedSections.projects) {
      updatedResume.projects = [
        ...currentResume.projects,
        ...(parseResult.resume.projects || []),
      ]
    }
    if (acceptedSections.certifications) {
      updatedResume.certifications = [
        ...currentResume.certifications,
        ...(parseResult.resume.certifications || []),
      ]
    }

    updatedResume.updated_at = new Date().toISOString()
    setCurrentResume(updatedResume)
    onClose?.()
  }

  const handleReparse = () => {
    if (!rawText) return
    const result = parseResumeText(rawText)
    setParseResult(result)
    setAcceptedSections({
      personalInfo: true,
      summary: true,
      experience: true,
      education: true,
      skills: true,
      projects: true,
      certifications: true,
    })
  }

  const renderSectionPreview = (key: SectionKey, data: unknown) => {
    switch (key) {
      case 'personalInfo':
        return <PersonalInfoPreview info={data as Record<string, unknown>} />
      case 'summary':
        return <p className="text-sm text-gray-600">{data as string}</p>
      case 'experience':
        return <ExperiencePreview entries={data as Array<Record<string, unknown>>} />
      case 'education':
        return <EducationPreview entries={data as Array<Record<string, unknown>>} />
      case 'skills':
        return <SkillsPreview entries={data as Array<Record<string, unknown>>} />
      case 'projects':
        return <ProjectsPreview entries={data as Array<Record<string, unknown>>} />
      case 'certifications':
        return <CertificationsPreview entries={data as Array<Record<string, unknown>>} />
      default:
        return null
    }
  }

  const getSectionData = (key: SectionKey): unknown => {
    if (!parseResult) return null
    switch (key) {
      case 'personalInfo': return parseResult.resume.personal_info
      case 'summary': return parseResult.resume.summary
      case 'experience': return parseResult.resume.experience
      case 'education': return parseResult.resume.education
      case 'skills': return parseResult.resume.skills
      case 'projects': return parseResult.resume.projects
      case 'certifications': return parseResult.resume.certifications
      default: return null
    }
  }

  const getSectionCount = (key: SectionKey): number => {
    if (!parseResult) return 0
    const section = parseResult.sections[key as keyof typeof parseResult.sections]
    if ('count' in section) return section.count
    if ('found' in section) return section.found ? 1 : 0
    return 0
  }

  const getSectionConfidence = (key: SectionKey): number => {
    if (!parseResult) return 0
    const section = parseResult.sections[key as keyof typeof parseResult.sections]
    return section.confidence
  }

  const hasAnyData = parseResult && Object.values(parseResult.sections).some((s) => s.found)

  return (
    <div className="space-y-6">
      {!parseResult && !isParsing && (
        <div
          {...getRootProps()}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors cursor-pointer ${
            isDragActive
              ? 'border-black bg-gray-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="mb-4 h-10 w-10 text-gray-400" />
          <p className="mb-2 text-sm font-medium text-gray-700">
            Drag & drop your resume here
          </p>
          <p className="mb-4 text-xs text-gray-400">
            Supports PDF, DOCX, and TXT (max 5MB)
          </p>
          <Button variant="outline" size="sm" className="gap-2">
            <FileText className="h-3.5 w-3.5" /> Browse Files
          </Button>
        </div>
      )}

      {isParsing && (
        <div className="flex flex-col items-center gap-4 py-12">
          <Loader2 className="h-10 w-10 animate-spin text-black" />
          <p className="text-sm text-gray-500">Parsing your resume...</p>
        </div>
      )}

      {parseResult && !isParsing && (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                <FileSearch className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm font-medium">{fileName}</p>
                <p className="text-xs text-gray-500">
                  Overall confidence: {Math.round(parseResult.confidence * 100)}%
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={handleReparse} className="gap-1.5">
                <RefreshCw className="h-3.5 w-3.5" /> Re-parse
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { setParseResult(null); setRawText(''); setFileName('') }}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <Progress value={parseResult.confidence * 100} className="w-full" />

          {parseResult.warnings.length > 0 && (
            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 shrink-0" />
                <div className="text-xs text-yellow-700">
                  <p className="font-medium mb-1">Warnings</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {parseResult.warnings.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Review Sections</p>

            {SECTIONS.map(({ key, label, icon }) => {
              const found = parseResult.sections[key as keyof typeof parseResult.sections].found
              const confidence = getSectionConfidence(key)
              const count = getSectionCount(key)
              const data = getSectionData(key)
              const isAccepted = acceptedSections[key]
              const isExpanded = expandedSections[key]

              return (
                <Card
                  key={key}
                  className={`transition-all ${isAccepted ? 'border-gray-200' : 'border-gray-200 opacity-50'}`}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center justify-between p-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleSection(key)}
                          className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                            isAccepted
                              ? 'bg-black border-black text-white'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          {isAccepted && <Check className="h-3 w-3" />}
                        </button>
                        <div className="flex items-center gap-2">
                          {icon}
                          <span className="text-sm font-medium">{label}</span>
                        </div>
                        {found && count > 0 && (
                          <Badge variant="secondary" className="text-xs">{count} found</Badge>
                        )}
                        {!found && (
                          <Badge variant="outline" className="text-xs text-gray-400">Not found</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <ConfidenceBadge confidence={confidence} />
                        {found && (
                          <button
                            onClick={() => toggleExpand(key)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        )}
                      </div>
                    </div>

                    {isExpanded && found && data != null && (
                      <div className="border-t px-3 py-3 bg-gray-50">
                        {renderSectionPreview(key, data)}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleApply} disabled={!hasAnyData} className="gap-2">
              <Sparkles className="h-4 w-4" />
              Apply to Resume
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
