'use client'

import * as React from 'react'
import { CoverLetterGenerator } from '@/components/cover-letter/cover-letter-generator'
import { api } from '@/lib/api'

export default function CoverLetterPage() {
  const [resumes, setResumes] = React.useState<Array<{ id: string; title: string }>>([])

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
        <h1 className="text-3xl font-light tracking-tight">Cover Letter Generator</h1>
        <p className="mt-1 text-gray-500">
          Create tailored cover letters for each application with AI assistance.
        </p>
      </div>

      <CoverLetterGenerator resumes={resumes} />
    </div>
  )
}
