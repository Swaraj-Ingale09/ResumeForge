'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { useUIStore } from '@/stores/ui-store'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PDFExportButton } from './pdf-export-button'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  TabStopType,
  TabStopPosition,
  BorderStyle,
  convertInchesToTwip,
} from 'docx'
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

      const children: Paragraph[] = []

      // Name
      children.push(new Paragraph({
        children: [new TextRun({ text: fullName, bold: true, size: 28, font: 'Calibri' })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
      }))

      // Title
      if (personal_info.professional_title) {
        children.push(new Paragraph({
          children: [new TextRun({ text: personal_info.professional_title, size: 22, color: '666666', font: 'Calibri' })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 100 },
        }))
      }

      // Contact line
      const contactParts = [personal_info.email, personal_info.phone, personal_info.location].filter(Boolean)
      if (contactParts.length > 0) {
        children.push(new Paragraph({
          children: [new TextRun({ text: contactParts.join(' | '), size: 20, color: '666666', font: 'Calibri' })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
        }))
      }

      // Divider
      children.push(new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CCCCCC' } },
        spacing: { after: 200 },
      }))

      // Summary
      if (summary) {
        children.push(new Paragraph({
          children: [new TextRun({ text: 'PROFESSIONAL SUMMARY', bold: true, size: 24, font: 'Calibri' })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        }))
        children.push(new Paragraph({
          children: [new TextRun({ text: summary, size: 22, font: 'Calibri' })],
          spacing: { after: 200 },
        }))
      }

      // Experience
      if (experience.length > 0) {
        children.push(new Paragraph({
          children: [new TextRun({ text: 'EXPERIENCE', bold: true, size: 24, font: 'Calibri' })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        }))
        experience.forEach((exp) => {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: exp.position || '', bold: true, size: 22, font: 'Calibri' }),
              new TextRun({ text: exp.company ? ` — ${exp.company}` : '', size: 22, font: 'Calibri' }),
            ],
            spacing: { before: 100 },
          }))
          if (exp.start_date) {
            children.push(new Paragraph({
              children: [new TextRun({
                text: `${exp.start_date} - ${exp.is_current ? 'Present' : exp.end_date || ''}`,
                size: 20, italics: true, color: '888888', font: 'Calibri',
              })],
              spacing: { after: 50 },
            }))
          }
          exp.highlights.filter(Boolean).forEach((h) => {
            children.push(new Paragraph({
              children: [new TextRun({ text: `\u2022 ${h}`, size: 22, font: 'Calibri' })],
              indent: { left: convertInchesToTwip(0.25) },
              spacing: { after: 30 },
            }))
          })
        })
      }

      // Education
      if (education.length > 0) {
        children.push(new Paragraph({
          children: [new TextRun({ text: 'EDUCATION', bold: true, size: 24, font: 'Calibri' })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        }))
        education.forEach((edu) => {
          children.push(new Paragraph({
            children: [
              new TextRun({
                text: `${edu.degree || ''}${edu.field_of_study ? ` in ${edu.field_of_study}` : ''}`,
                bold: true, size: 22, font: 'Calibri',
              }),
              new TextRun({ text: edu.institution ? ` — ${edu.institution}` : '', size: 22, font: 'Calibri' }),
            ],
            spacing: { after: 50 },
          }))
        })
      }

      // Skills
      if (skills.length > 0) {
        children.push(new Paragraph({
          children: [new TextRun({ text: 'SKILLS', bold: true, size: 24, font: 'Calibri' })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        }))
        children.push(new Paragraph({
          children: [new TextRun({ text: skills.map((s) => s.name).join(', '), size: 22, font: 'Calibri' })],
          spacing: { after: 200 },
        }))
      }

      // Projects
      if (projects.length > 0) {
        children.push(new Paragraph({
          children: [new TextRun({ text: 'PROJECTS', bold: true, size: 24, font: 'Calibri' })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        }))
        projects.forEach((proj) => {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: proj.name || '', bold: true, size: 22, font: 'Calibri' }),
              new TextRun({ text: proj.description ? `: ${proj.description}` : '', size: 22, font: 'Calibri' }),
            ],
            spacing: { after: 50 },
          }))
          if (proj.technologies.length > 0) {
            children.push(new Paragraph({
              children: [new TextRun({ text: `Tech: ${proj.technologies.join(', ')}`, size: 20, italics: true, color: '888888', font: 'Calibri' })],
              indent: { left: convertInchesToTwip(0.25) },
              spacing: { after: 50 },
            }))
          }
        })
      }

      // Certifications
      if (certifications.length > 0) {
        children.push(new Paragraph({
          children: [new TextRun({ text: 'CERTIFICATIONS', bold: true, size: 24, font: 'Calibri' })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        }))
        certifications.forEach((cert) => {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: cert.name || '', bold: true, size: 22, font: 'Calibri' }),
              new TextRun({ text: cert.issuer ? ` — ${cert.issuer}` : '', size: 22, font: 'Calibri' }),
            ],
            spacing: { after: 50 },
          }))
        })
      }

      const doc = new Document({
        sections: [{
          properties: {
            page: {
              margin: {
                top: convertInchesToTwip(0.75),
                right: convertInchesToTwip(0.75),
                bottom: convertInchesToTwip(0.75),
                left: convertInchesToTwip(0.75),
              },
            },
          },
          children,
        }],
      })

      const blob = await Packer.toBlob(doc)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${currentResume.title || 'resume'}.docx`
      a.click()
      URL.revokeObjectURL(url)

      addToast({ title: 'DOCX exported successfully', variant: 'success' })
    } catch {
      addToast({ title: 'Failed to export DOCX', variant: 'error' })
    } finally {
      setIsExporting(null)
    }
  }

  const handleExportDOCXServer = async (style: string = 'professional') => {
    setIsExporting('docx-server')
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'}/pdf/resumes/${currentResume.id}/export/docx/?style=${style}`,
        { credentials: 'include' },
      )
      if (!response.ok) throw new Error('Export failed')
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${currentResume.title || 'resume'}_${style}.docx`
      a.click()
      URL.revokeObjectURL(url)
      addToast({ title: `DOCX (${style}) exported successfully`, variant: 'success' })
    } catch {
      addToast({ title: 'Failed to export DOCX from server', variant: 'error' })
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
    try {
      const data = await api.post<{ share_url: string; share_token: string }>(
        `/resumes/${currentResume.id}/share/`,
      )
      if (data.share_url) {
        const fullUrl = `${window.location.origin}${data.share_url}`
        setShareLink(fullUrl)
        addToast({ title: 'Share link generated', variant: 'success' })
      } else {
        setShareLink(null)
        addToast({ title: 'Sharing disabled', variant: 'success' })
      }
    } catch {
      addToast({ title: 'Failed to generate share link', variant: 'error' })
    }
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
      label: 'Export as DOCX (Local)',
      description: 'Editable in Microsoft Word — generated in browser',
      icon: <FileText className="h-5 w-5" />,
      onClick: handleExportDOCX,
    },
    {
      id: 'docx-server',
      label: 'Export as DOCX (Server)',
      description: 'Professional template via server — higher quality',
      icon: <FileText className="h-5 w-5" />,
      onClick: () => handleExportDOCXServer('professional'),
    },
    {
      id: 'docx-modern',
      label: 'Export DOCX — Modern Style',
      description: 'Modern template with accent colors',
      icon: <FileText className="h-5 w-5" />,
      onClick: () => handleExportDOCXServer('modern'),
    },
    {
      id: 'docx-creative',
      label: 'Export DOCX — Creative Style',
      description: 'Creative template for design-oriented roles',
      icon: <FileText className="h-5 w-5" />,
      onClick: () => handleExportDOCXServer('creative'),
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
