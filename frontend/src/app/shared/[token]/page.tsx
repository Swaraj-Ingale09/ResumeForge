'use client'

import * as React from 'react'
import { useParams } from 'next/navigation'
import { api } from '@/lib/api'
import { ResumePreview } from '@/components/resume/preview/resume-preview'
import { useResumeStore } from '@/stores/resume-store'
import type { Resume } from '@/types'
import { Loader2, AlertCircle } from 'lucide-react'

interface SharedResume {
  id: string
  title: string
  parsed_data: Record<string, any>
  template_id: string
}

export default function SharedResumePage() {
  const params = useParams()
  const token = params.token as string
  const [resume, setResume] = React.useState<SharedResume | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const setCurrentResume = useResumeStore((s) => s.setCurrentResume)

  React.useEffect(() => {
    const fetchShared = async () => {
      try {
        const data = await api.get<SharedResume>(`/resumes/public/${token}/`)
        setResume(data)
        const resumeForStore: Resume = {
          id: data.id,
          user_id: 'shared',
          title: data.title,
          template: data.template_id || 'modern',
          personal_info: (data.parsed_data as any)?.personal_info || { first_name: '', last_name: '', email: '', phone: '', location: '' },
          summary: (data.parsed_data as any)?.summary || '',
          experience: (data.parsed_data as any)?.experience || [],
          education: (data.parsed_data as any)?.education || [],
          skills: (data.parsed_data as any)?.skills || [],
          projects: (data.parsed_data as any)?.projects || [],
          certifications: (data.parsed_data as any)?.certifications || [],
          created_at: (data as any).created_at || new Date().toISOString(),
          updated_at: (data as any).updated_at || new Date().toISOString(),
        }
        setCurrentResume(resumeForStore)
      } catch {
        setError('Resume not found or no longer shared')
      } finally {
        setLoading(false)
      }
    }
    if (token) fetchShared()
    return () => setCurrentResume(null)
  }, [token, setCurrentResume])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !resume) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-xl font-semibold">Resume Not Available</h1>
          <p className="mt-2 text-muted-foreground">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-4xl px-4">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold">{resume.title}</h1>
          <p className="text-sm text-muted-foreground">Shared Resume</p>
        </div>
        <ResumePreview />
      </div>
    </div>
  )
}
