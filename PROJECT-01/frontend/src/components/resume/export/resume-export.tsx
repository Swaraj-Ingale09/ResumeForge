'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { useUIStore } from '@/stores/ui-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PDFExportButton } from './pdf-export-button'
import {
  FileText,
  File,
  Share2,
  Copy,
  Check,
  Loader2,
  ExternalLink,
} from 'lucide-react'

interface ResumeExportProps {
  onClose?: () => void
}

export function ResumeExport({ onClose }: ResumeExportProps) {
  const { currentResume } = useResumeStore()
  const { addToast } = useUIStore()
  const [isExporting, setIsExporting] = React.useState<string | null>(null)
  const [shareLink, setShareLink] = React.useState<string | null>(null)
  const [copied, setCopied] = React.useState(false)

  if (!currentResume) return null

  const handleExportDOCX = async () => {
    setIsExporting('docx')
    try {
      const { personal_info, summary, experience, education, skills, projects, certifications } = currentResume
      const fullName = [personal_info.first_name, personal_info.last_name].filter(Boolean).join(' ')

      let html = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset="utf-8"><title>${currentResume.title}</title></head>
        <body style="font-family: Calibri, sans-serif; font-size: 11pt;">
        <h1 style="text-align: center; margin-bottom: 5pt;">${fullName}</h1>
        <p style="text-align: center; color: #666; margin-bottom: 5pt;">${personal_info.professional_title || ''}</p>
        <p style="text-align: center; color: #666; font-size: 10pt;">
          ${[personal_info.email, personal_info.phone, personal_info.location].filter(Boolean).join(' | ')}
        </p>
        <hr/>
      `

      if (summary) {
        html += `<h2 style="border-bottom: 1px solid #ccc; padding-bottom: 3pt;">Professional Summary</h2><p>${summary}</p>`
      }

      if (experience.length > 0) {
        html += `<h2 style="border-bottom: 1px solid #ccc; padding-bottom: 3pt;">Experience</h2>`
        experience.forEach((exp) => {
          html += `<p><strong>${exp.position}</strong>${exp.company ? ` — ${exp.company}` : ''}</p>`
          if (exp.highlights.filter(Boolean).length > 0) {
            html += '<ul>'
            exp.highlights.filter(Boolean).forEach((h) => { html += `<li>${h}</li>` })
            html += '</ul>'
          }
        })
      }

      if (education.length > 0) {
        html += `<h2 style="border-bottom: 1px solid #ccc; padding-bottom: 3pt;">Education</h2>`
        education.forEach((edu) => {
          html += `<p><strong>${edu.degree}${edu.field_of_study ? ` in ${edu.field_of_study}` : ''}</strong> — ${edu.institution}</p>`
        })
      }

      if (skills.length > 0) {
        html += `<h2 style="border-bottom: 1px solid #ccc; padding-bottom: 3pt;">Skills</h2><p>${skills.map((s) => s.name).join(', ')}</p>`
      }

      if (projects.length > 0) {
        html += `<h2 style="border-bottom: 1px solid #ccc; padding-bottom: 3pt;">Projects</h2>`
        projects.forEach((proj) => {
          html += `<p><strong>${proj.name}</strong>: ${proj.description || ''}</p>`
        })
      }

      if (certifications.length > 0) {
        html += `<h2 style="border-bottom: 1px solid #ccc; padding-bottom: 3pt;">Certifications</h2>`
        certifications.forEach((cert) => {
          html += `<p><strong>${cert.name}</strong> — ${cert.issuer}</p>`
        })
      }

      html += '</body></html>'

      const blob = new Blob([html], { type: 'application/msword' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${currentResume.title || 'resume'}.doc`
      a.click()
      URL.revokeObjectURL(url)

      addToast({ title: 'DOCX exported successfully', variant: 'success' })
    } catch {
      addToast({ title: 'Failed to export DOCX', variant: 'error' })
    } finally {
      setIsExporting(null)
    }
  }

  const handleExportText = () => {
    setIsExporting('text')
    try {
      const { personal_info, summary, experience, education, skills, projects, certifications } = currentResume
      const fullName = [personal_info.first_name, personal_info.last_name].filter(Boolean).join(' ')

      let text = `${fullName}\n`
      if (personal_info.professional_title) text += `${personal_info.professional_title}\n`
      text += [personal_info.email, personal_info.phone, personal_info.location].filter(Boolean).join(' | ') + '\n'
      text += '\n'

      if (summary) {
        text += `PROFESSIONAL SUMMARY\n${'='.repeat(40)}\n${summary}\n\n`
      }

      if (experience.length > 0) {
        text += `EXPERIENCE\n${'='.repeat(40)}\n`
        experience.forEach((exp) => {
          text += `${exp.position}${exp.company ? ` — ${exp.company}` : ''}\n`
          text += `${exp.start_date} - ${exp.is_current ? 'Present' : exp.end_date || ''}\n`
          exp.highlights.filter(Boolean).forEach((h) => { text += `  \u2022 ${h}\n` })
          text += '\n'
        })
      }

      if (education.length > 0) {
        text += `EDUCATION\n${'='.repeat(40)}\n`
        education.forEach((edu) => {
          text += `${edu.degree}${edu.field_of_study ? ` in ${edu.field_of_study}` : ''} — ${edu.institution}\n`
        })
        text += '\n'
      }

      if (skills.length > 0) {
        text += `SKILLS\n${'='.repeat(40)}\n${skills.map((s) => s.name).join(', ')}\n\n`
      }

      if (projects.length > 0) {
        text += `PROJECTS\n${'='.repeat(40)}\n`
        projects.forEach((proj) => {
          text += `${proj.name}: ${proj.description || ''}\n`
          if (proj.technologies.length > 0) text += `  Tech: ${proj.technologies.join(', ')}\n`
        })
        text += '\n'
      }

      if (certifications.length > 0) {
        text += `CERTIFICATIONS\n${'='.repeat(40)}\n`
        certifications.forEach((cert) => {
          text += `${cert.name} — ${cert.issuer}\n`
        })
      }

      const blob = new Blob([text], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${currentResume.title || 'resume'}.txt`
      a.click()
      URL.revokeObjectURL(url)

      addToast({ title: 'Text exported successfully', variant: 'success' })
    } catch {
      addToast({ title: 'Failed to export text', variant: 'error' })
    } finally {
      setIsExporting(null)
    }
  }

  const handleGenerateShareLink = async () => {
    const link = `https://resumeforge.dev/shared/${currentResume.id}`
    setShareLink(link)
    addToast({ title: 'Share link generated', variant: 'success' })
  }

  const handleCopyLink = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink)
      setCopied(true)
      addToast({ title: 'Link copied to clipboard', variant: 'success' })
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const exportOptions = [
    {
      id: 'docx',
      label: 'Export as DOCX',
      description: 'Editable in Microsoft Word',
      icon: <FileText className="h-5 w-5" />,
      onClick: handleExportDOCX,
    },
    {
      id: 'text',
      label: 'Export as Text',
      description: 'Plain text format for ATS systems',
      icon: <File className="h-5 w-5" />,
      onClick: handleExportText,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <PDFExportButton />

        {exportOptions.map((option) => (
          <button
            key={option.id}
            onClick={option.onClick}
            disabled={isExporting !== null}
            className="flex w-full items-center gap-4 rounded-xl border border-gray-200 p-4 text-left transition-colors hover:border-black hover:bg-gray-50 disabled:opacity-50"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-black">
              {isExporting === option.id ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                option.icon
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-black">{option.label}</p>
              <p className="text-xs text-gray-500">{option.description}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="border-t border-gray-200 pt-6">
        <h4 className="mb-3 text-sm font-medium text-gray-700">Share Resume</h4>
        {shareLink ? (
          <div className="flex gap-2">
            <Input value={shareLink} readOnly className="flex-1 text-sm" />
            <Button variant="outline" size="icon" onClick={handleCopyLink}>
              {copied ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
            <Button variant="outline" size="icon" onClick={() => window.open(shareLink, '_blank')}>
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={handleGenerateShareLink}
            className="w-full gap-2"
          >
            <Share2 className="h-4 w-4" /> Generate Share Link
          </Button>
        )}
      </div>
    </div>
  )
}
