'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { cn } from '@/lib/utils'
import { getTemplate } from './templates'
import { AlertTriangle } from 'lucide-react'

interface ResumePreviewProps {
  scale?: number
  className?: string
  fluid?: boolean
  showPageWarning?: boolean
}

// A4 height in pixels at 96 DPI = 1123px (297mm)
const A4_HEIGHT_PX = 1123

export function ResumePreview({ scale = 1, className, fluid = false, showPageWarning = true }: ResumePreviewProps) {
  const { currentResume, theme } = useResumeStore()
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [pageCount, setPageCount] = React.useState(1)

  React.useEffect(() => {
    if (!containerRef.current) return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const height = entry.contentRect.height
        const pages = Math.max(1, Math.ceil(height / A4_HEIGHT_PX))
        setPageCount(pages)
      }
    })
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [currentResume])

  if (!currentResume) return null

  const Template = getTemplate(currentResume.template || 'modern')

  if (fluid) {
    return (
      <div className="space-y-2">
        <div
          ref={containerRef}
          className={cn('bg-white shadow-lg w-full', className)}
          style={{ zoom: scale }}
        >
          <Template resume={currentResume} theme={theme} scale={1} fluid={false} />
        </div>
        {showPageWarning && pageCount > 1 && (
          <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-700">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>
              Content spans {pageCount} pages ({Math.round((pageCount - 1) * 100)}% overflow).
              {pageCount > 2 ? ' Consider reducing content.' : ' Consider trimming to fit 1 page.'}
            </span>
          </div>
        )}
        {showPageWarning && pageCount === 1 && (
          <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-3 py-2 text-xs text-green-700">
            <span>Fits on 1 page</span>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div ref={containerRef} className={cn('bg-white shadow-lg', className)}>
        <Template resume={currentResume} theme={theme} scale={scale} />
      </div>
      {showPageWarning && pageCount > 1 && (
        <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>
            Spans {pageCount} pages. Consider reducing content.
          </span>
        </div>
      )}
    </div>
  )
}
