'use client'

import * as React from 'react'
import { JdOptimizer } from '@/components/jd-optimizer/jd-optimizer'
import { api } from '@/lib/api'

export default function JdOptimizerPage() {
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
        <h1 className="text-3xl font-light tracking-tight">Job Description Optimizer</h1>
        <p className="mt-1 text-gray-500">
          Optimize your resume for specific job descriptions to maximize your chances.
        </p>
      </div>

      <JdOptimizer
        resumes={resumes}
        resumeId={selectedResumeId}
        onResumeSelect={setSelectedResumeId}
      />
    </div>
  )
}
