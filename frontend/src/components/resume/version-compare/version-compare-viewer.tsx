'use client'

import * as React from 'react'
import { computeResumeDiff, type SectionDiff } from '@/lib/version-diff'
import { DiffLineRenderer } from './diff-line'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  X,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Check,
} from 'lucide-react'
import type { Resume } from '@/types'
import { cn } from '@/lib/utils'

interface VersionCompareViewerProps {
  versionAName: string
  versionBName: string
  resumeA: Resume
  resumeB: Resume
  onClose: () => void
  onApply?: (resume: Resume, side: 'left' | 'right') => void
}

export function VersionCompareViewer({
  versionAName,
  versionBName,
  resumeA,
  resumeB,
  onClose,
  onApply,
}: VersionCompareViewerProps) {
  const sections = React.useMemo(
    () => computeResumeDiff(resumeA, resumeB),
    [resumeA, resumeB]
  )

  const [expandedSections, setExpandedSections] = React.useState<Set<string>>(
    new Set(sections.filter((s) => s.hasChanges).map((s) => s.section))
  )

  const changedCount = sections.filter((s) => s.hasChanges).length
  const totalCount = sections.length

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(section)) {
        next.delete(section)
      } else {
        next.add(section)
      }
      return next
    })
  }

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold">Version Comparison</h3>
          <Badge variant="secondary" className="text-xs">
            {changedCount} of {totalCount} sections changed
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          {onApply && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onApply(resumeA, 'left')}
                className="gap-1 text-xs"
              >
                <ArrowLeft className="h-3 w-3" /> Keep {versionAName}
              </Button>
              <Button
                size="sm"
                onClick={() => onApply(resumeB, 'right')}
                className="gap-1 text-xs"
              >
                Keep {versionBName} <ArrowRight className="h-3 w-3" />
              </Button>
            </>
          )}
          <Button variant="ghost" size="icon" onClick={onClose} className="h-7 w-7">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Column labels */}
      <div className="grid grid-cols-2 border-b border-gray-100 bg-gray-50 text-xs font-medium">
        <div className="border-r border-gray-200 px-4 py-2 text-gray-600">
          {versionAName}
        </div>
        <div className="px-4 py-2 text-gray-600">
          {versionBName}
        </div>
      </div>

      {/* Diff sections */}
      <div className="flex-1 overflow-y-auto">
        {sections.map((section) => (
          <DiffSection
            key={section.section}
            section={section}
            expanded={expandedSections.has(section.section)}
            onToggle={() => toggleSection(section.section)}
          />
        ))}

        {changedCount === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Check className="mb-2 h-8 w-8 text-green-500" />
            <p className="text-sm font-medium text-gray-600">No differences found</p>
            <p className="text-xs text-gray-400">These versions are identical</p>
          </div>
        )}
      </div>
    </div>
  )
}

function DiffSection({
  section,
  expanded,
  onToggle,
}: {
  section: SectionDiff
  expanded: boolean
  onToggle: () => void
}) {
  return (
    <div className={cn('border-b border-gray-100', section.hasChanges && 'bg-purple-50/30')}>
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-xs font-medium transition-colors hover:bg-gray-50"
      >
        {expanded ? (
          <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
        )}
        <span className={section.hasChanges ? 'font-semibold text-purple-700' : 'text-gray-500'}>
          {section.label}
        </span>
        {section.hasChanges && (
          <Badge variant="outline" className="ml-auto text-[10px] border-purple-200 text-purple-600">
            Changed
          </Badge>
        )}
      </button>

      {expanded && (
        <div className="grid grid-cols-2 border-t border-gray-100">
          <div className="border-r border-gray-200 p-2">
            <DiffLineRenderer lines={section.lines} side="left" />
          </div>
          <div className="p-2">
            <DiffLineRenderer lines={section.lines} side="right" />
          </div>
        </div>
      )}
    </div>
  )
}
