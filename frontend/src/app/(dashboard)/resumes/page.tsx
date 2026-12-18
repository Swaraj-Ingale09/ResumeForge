'use client'

import * as React from 'react'
import Link from 'next/link'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SearchInput } from '@/components/ui/search-input'
import { Pagination } from '@/components/ui/pagination'
import { ErrorBoundary } from '@/components/error-boundary'
import { FileText, Plus, Loader2, ArrowRight, Target, Building2 } from 'lucide-react'
import type { PaginatedResponse } from '@/types'

interface ResumeListItem {
  id: string
  title: string
  status: string
  target_role: string | null
  target_industry: string | null
  version: number
  is_public: boolean
  section_count: number
  created_at: string
  updated_at: string
}

export default function ResumesPage() {
  const [resumes, setResumes] = React.useState<ResumeListItem[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [search, setSearch] = React.useState('')
  const [page, setPage] = React.useState(1)
  const [totalCount, setTotalCount] = React.useState(0)
  const pageSize = 20

  React.useEffect(() => {
    loadResumes()
  }, [page, search])

  async function loadResumes() {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', String(page))
      if (search) params.set('search', search)
      const data = await api.get<PaginatedResponse<ResumeListItem>>(
        `/resumes/?${params.toString()}`
      )
      setResumes(data.results)
      setTotalCount(data.count)
    } catch {
      setResumes([])
      setTotalCount(0)
    }
    setIsLoading(false)
  }

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light tracking-tight">Resumes</h1>
            <p className="mt-1 text-gray-500">
              Manage and organize all your resumes.
            </p>
          </div>
          <Link href="/resume/builder">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Resume
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <SearchInput
            value={search}
            onChange={(v) => { setSearch(v); setPage(1) }}
            placeholder="Search resumes..."
            className="max-w-sm"
          />
          <Badge variant="secondary">{totalCount} resumes</Badge>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : resumes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/40 mb-4">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-1">
              {search ? 'No results found' : 'No resumes yet'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {search
                ? `No resumes match "${search}". Try a different search.`
                : 'Create your first resume to get started.'}
            </p>
            {!search && (
              <Link href="/resume/builder">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Resume
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {resumes.map((resume) => (
                <Link key={resume.id} href={`/resume/builder?resume=${resume.id}`}>
                  <Card className="group cursor-pointer transition-all hover:border-border/80 hover:shadow-md hover:-translate-y-0.5">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted/40">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <Badge variant="outline" className="text-xs">
                          v{resume.version}
                        </Badge>
                      </div>
                      <h3 className="font-semibold mb-1 truncate">{resume.title}</h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                        {resume.target_role && (
                          <span className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            {resume.target_role}
                          </span>
                        )}
                        {resume.target_industry && (
                          <span className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {resume.target_industry}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          {resume.section_count} sections
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                          Open <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            <Pagination
              currentPage={page}
              totalCount={totalCount}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </ErrorBoundary>
  )
}
