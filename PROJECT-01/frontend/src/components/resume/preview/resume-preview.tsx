'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { cn } from '@/lib/utils'
import { getTemplate } from './templates'

interface ResumePreviewProps {
  scale?: number
  className?: string
  fluid?: boolean
}

export function ResumePreview({ scale = 1, className, fluid = false }: ResumePreviewProps) {
  const { currentResume, theme } = useResumeStore()

  if (!currentResume) return null

  const Template = getTemplate(currentResume.template || 'modern')

  if (fluid) {
    return (
      <div
        className={cn('bg-white shadow-lg w-full', className)}
        style={{ zoom: scale }}
      >
        <Template resume={currentResume} theme={theme} scale={1} fluid={false} />
      </div>
    )
  }

  return (
    <div className={cn('bg-white shadow-lg', className)}>
      <Template resume={currentResume} theme={theme} scale={scale} />
    </div>
  )
}
