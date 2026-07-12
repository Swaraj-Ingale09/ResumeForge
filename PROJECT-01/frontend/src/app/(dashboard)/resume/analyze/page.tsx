'use client'

import * as React from 'react'
import { ResumeAnalyzer } from '@/components/analysis/resume-analyzer'
import { api } from '@/lib/api'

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
