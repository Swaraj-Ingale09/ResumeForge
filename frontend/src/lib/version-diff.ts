/**
 * Diff utilities for version comparison.
 * Uses the `diff` library for text comparison.
 */
import { diffLines, diffWords, type Change } from 'diff'
import type { Resume } from '@/types'

export interface DiffLine {
  value: string
  type: 'added' | 'removed' | 'unchanged'
}

export interface SectionDiff {
  section: string
  label: string
  lines: DiffLine[]
  hasChanges: boolean
}

/**
 * Compute word-level diff between two strings.
 */
export function computeWordDiff(oldStr: string, newStr: string): DiffLine[] {
  const changes: Change[] = diffWords(oldStr || '', newStr || '')
  return changes.map((c) => ({
    value: c.value,
    type: c.added ? 'added' : c.removed ? 'removed' : 'unchanged',
  }))
}

/**
 * Compute line-level diff between two strings.
 */
export function computeLineDiff(oldStr: string, newStr: string): DiffLine[] {
  const changes: Change[] = diffLines(oldStr || '', newStr || '')
  return changes.map((c) => ({
    value: c.value,
    type: c.added ? 'added' : c.removed ? 'removed' : 'unchanged',
  }))
}

/**
 * Compare two resume objects section by section.
 */
export function computeResumeDiff(oldResume: Resume, newResume: Resume): SectionDiff[] {
  const sections: SectionDiff[] = []

  // Summary
  const summaryLines = computeLineDiff(oldResume.summary, newResume.summary)
  sections.push({
    section: 'summary',
    label: 'Professional Summary',
    lines: summaryLines,
    hasChanges: summaryLines.some((l) => l.type !== 'unchanged'),
  })

  // Experience
  const expSections = diffExperienceEntries(oldResume.experience, newResume.experience)
  sections.push(...expSections)

  // Education
  const eduSections = diffEducationEntries(oldResume.education, newResume.education)
  sections.push(...eduSections)

  // Skills
  const oldSkills = oldResume.skills.map((s) => s.name).sort().join(', ')
  const newSkills = newResume.skills.map((s) => s.name).sort().join(', ')
  const skillLines = computeLineDiff(oldSkills, newSkills)
  sections.push({
    section: 'skills',
    label: 'Skills',
    lines: skillLines,
    hasChanges: skillLines.some((l) => l.type !== 'unchanged'),
  })

  // Projects
  const projSections = diffProjectEntries(oldResume.projects, newResume.projects)
  sections.push(...projSections)

  // Certifications
  const oldCerts = oldResume.certifications.map((c) => `${c.name} — ${c.issuer}`).join('\n')
  const newCerts = newResume.certifications.map((c) => `${c.name} — ${c.issuer}`).join('\n')
  const certLines = computeLineDiff(oldCerts, newCerts)
  sections.push({
    section: 'certifications',
    label: 'Certifications',
    lines: certLines,
    hasChanges: certLines.some((l) => l.type !== 'unchanged'),
  })

  return sections
}

function diffExperienceEntries(
  oldExp: Resume['experience'],
  newExp: Resume['experience']
): SectionDiff[] {
  const sections: SectionDiff[] = []
  const maxLen = Math.max(oldExp.length, newExp.length)

  for (let i = 0; i < maxLen; i++) {
    const old = oldExp[i]
    const neu = newExp[i]
    const label = neu?.position || old?.position || `Experience ${i + 1}`

    if (!old) {
      sections.push({
        section: `experience_${i}`,
        label: `+ ${label}`,
        lines: [{ value: formatExperienceEntry(neu!), type: 'added' }],
        hasChanges: true,
      })
    } else if (!neu) {
      sections.push({
        section: `experience_${i}`,
        label: `- ${label}`,
        lines: [{ value: formatExperienceEntry(old), type: 'removed' }],
        hasChanges: true,
      })
    } else {
      const oldText = formatExperienceEntry(old)
      const newText = formatExperienceEntry(neu)
      const lines = computeLineDiff(oldText, newText)
      sections.push({
        section: `experience_${i}`,
        label,
        lines,
        hasChanges: lines.some((l) => l.type !== 'unchanged'),
      })
    }
  }
  return sections
}

function diffEducationEntries(
  oldEdu: Resume['education'],
  newEdu: Resume['education']
): SectionDiff[] {
  const sections: SectionDiff[] = []
  const maxLen = Math.max(oldEdu.length, newEdu.length)

  for (let i = 0; i < maxLen; i++) {
    const old = oldEdu[i]
    const neu = newEdu[i]
    const label = neu?.institution || old?.institution || `Education ${i + 1}`

    if (!old) {
      sections.push({
        section: `education_${i}`,
        label: `+ ${label}`,
        lines: [{ value: formatEducationEntry(neu!), type: 'added' }],
        hasChanges: true,
      })
    } else if (!neu) {
      sections.push({
        section: `education_${i}`,
        label: `- ${label}`,
        lines: [{ value: formatEducationEntry(old), type: 'removed' }],
        hasChanges: true,
      })
    } else {
      const oldText = formatEducationEntry(old)
      const newText = formatEducationEntry(neu)
      const lines = computeLineDiff(oldText, newText)
      sections.push({
        section: `education_${i}`,
        label,
        lines,
        hasChanges: lines.some((l) => l.type !== 'unchanged'),
      })
    }
  }
  return sections
}

function diffProjectEntries(
  oldProj: Resume['projects'],
  newProj: Resume['projects']
): SectionDiff[] {
  const sections: SectionDiff[] = []
  const maxLen = Math.max(oldProj.length, newProj.length)

  for (let i = 0; i < maxLen; i++) {
    const old = oldProj[i]
    const neu = newProj[i]
    const label = neu?.name || old?.name || `Project ${i + 1}`

    if (!old) {
      sections.push({
        section: `project_${i}`,
        label: `+ ${label}`,
        lines: [{ value: neu!.description || '', type: 'added' }],
        hasChanges: true,
      })
    } else if (!neu) {
      sections.push({
        section: `project_${i}`,
        label: `- ${label}`,
        lines: [{ value: old.description || '', type: 'removed' }],
        hasChanges: true,
      })
    } else {
      const lines = computeLineDiff(old.description || '', neu.description || '')
      sections.push({
        section: `project_${i}`,
        label,
        lines,
        hasChanges: lines.some((l) => l.type !== 'unchanged'),
      })
    }
  }
  return sections
}

function formatExperienceEntry(exp: Resume['experience'][0]): string {
  const parts = [
    `${exp.position}${exp.company ? ` at ${exp.company}` : ''}`,
    exp.location ? `Location: ${exp.location}` : '',
    `${exp.start_date || '?'} - ${exp.is_current ? 'Present' : exp.end_date || '?'}`,
    exp.description || '',
    ...exp.highlights.filter(Boolean).map((h) => `• ${h}`),
  ]
  return parts.filter(Boolean).join('\n')
}

function formatEducationEntry(edu: Resume['education'][0]): string {
  const parts = [
    `${edu.degree}${edu.field_of_study ? ` in ${edu.field_of_study}` : ''}`,
    edu.institution,
    `${edu.start_date || '?'} - ${edu.end_date || '?'}`,
    edu.gpa ? `GPA: ${edu.gpa}` : '',
    ...edu.highlights.filter(Boolean),
  ]
  return parts.filter(Boolean).join('\n')
}
