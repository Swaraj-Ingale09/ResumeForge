'use client'

import * as React from 'react'
import dynamic from 'next/dynamic'
import { api } from '@/lib/api'

const ResumeAnalyzer = dynamic(
  () => import('@/components/analysis/resume-analyzer').then(m => ({ default: m.ResumeAnalyzer })),
  { ssr: false, loading: () => <PageLoader /> }
)

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
        <p className="text-sm text-gray-500">Loading Resume Analyzer...</p>
      </div>
    </div>
  )
}

export default function AnalyzePage() {
  const [resumes, setResumes] = React.useState<Array<{ id: string; title: string }>>([])
  const [selectedResumeId, setSelectedResumeId] = React.useState<string>('')

  React.useEffect(() => {
    async function loadResumes() {
      try {
        const data = await api.get<{ results: Array<{ id: string; title: string }> }>('/resumes/')
        setResumes(data.results.map((r) => ({ id: r.id, title: r.title })))
      } catch {
        setResumes([])
      }
    }
    loadResumes()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">Resume Analysis</h1>
        <p className="mt-1 text-gray-500">
          Get AI-powered feedback to optimize your resume for ATS and recruiters.
        </p>
      </div>

      <ResumeAnalyzer
        resumes={resumes}
        resumeId={selectedResumeId}
        onResumeSelect={setSelectedResumeId}
      />
    </div>
  )
}
