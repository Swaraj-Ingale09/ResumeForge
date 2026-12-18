'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import type { ATSScore } from '@/lib/ats-engine'
import { Progress } from '@/components/ui/progress'
import {
  AlertTriangle,
  XCircle,
  Info,
  ExternalLink,
} from 'lucide-react'

interface ATSHudPopoverProps {
  atsScore: ATSScore
  onClose: () => void
}

const BREAKDOWN_LABELS: Record<string, string> = {
  keywordMatch: 'Keyword Match',
  skillsCoverage: 'Skills Coverage',
  jobTitleAlignment: 'Job Title Alignment',
  experienceDepth: 'Experience Depth',
  quantifiedImpact: 'Quantified Impact',
  formatting: 'Formatting',
  sectionStructure: 'Section Structure',
  education: 'Education',
}

const SECTION_MAP: Record<string, string> = {
  'keyword match': 'skills',
  'skills coverage': 'skills',
  'job title alignment': 'personal',
  'experience depth': 'experience',
  'quantified impact': 'experience',
  formatting: 'personal',
  'section structure': 'summary',
  education: 'education',
  'bullet points': 'experience',
  'contact info': 'personal',
}

export function ATSHudPopover({ atsScore, onClose }: ATSHudPopoverProps) {
  const { setActiveSection } = useResumeStore()

  const handleIssueClick = (category: string) => {
    const section = SECTION_MAP[category.toLowerCase()]
    if (section) {
      setActiveSection(section)
      onClose()
    }
  }

  return (
    <div className="space-y-4 p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">ATS Score Breakdown</h4>
        <span className="text-2xl font-bold">{atsScore.overall}</span>
      </div>

      {/* Breakdown bars */}
      <div className="space-y-2.5">
        {Object.entries(atsScore.breakdown).map(([key, value]) => (
          <div key={key}>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-gray-600">
                {BREAKDOWN_LABELS[key] || key}
              </span>
              <span className="font-medium">{value}%</span>
            </div>
            <Progress value={value} className="h-1.5" />
          </div>
        ))}
      </div>

      {/* Issues */}
      {atsScore.issues.length > 0 && (
        <div className="space-y-2">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Issues ({atsScore.issues.length})
          </h5>
          <div className="max-h-32 space-y-1.5 overflow-y-auto">
            {atsScore.issues.slice(0, 4).map((issue, i) => (
              <button
                key={i}
                onClick={() => handleIssueClick(issue.category)}
                className={`w-full rounded-lg border p-2 text-left text-xs transition-colors hover:opacity-80 ${
                  issue.severity === 'critical'
                    ? 'border-red-200 bg-red-50'
                    : issue.severity === 'warning'
                      ? 'border-orange-200 bg-orange-50'
                      : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-start gap-1.5">
                  {issue.severity === 'critical' ? (
                    <XCircle className="mt-0.5 h-3 w-3 shrink-0 text-red-500" />
                  ) : issue.severity === 'warning' ? (
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-orange-500" />
                  ) : (
                    <Info className="mt-0.5 h-3 w-3 shrink-0 text-blue-500" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium">{issue.category}</p>
                    <p className="text-gray-500">{issue.message}</p>
                  </div>
                  <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-gray-400" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quick suggestions */}
      {atsScore.suggestions.length > 0 && (
        <div className="space-y-2">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Quick Fixes
          </h5>
          <div className="space-y-1.5">
            {atsScore.suggestions.slice(0, 3).map((s, i) => (
              <div
                key={i}
                className="flex items-start gap-1.5 rounded-lg border border-gray-100 bg-gray-50 p-2 text-xs"
              >
                <div className="mt-0.5 h-3 w-3 shrink-0 text-green-500">✓</div>
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="text-gray-500">{s.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
