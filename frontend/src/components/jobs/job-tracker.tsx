'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SearchInput } from '@/components/ui/search-input'
import { Pagination } from '@/components/ui/pagination'
import { JobCard } from './job-card'
import { JobForm } from './job-form'
import { JobStats } from './job-stats'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select'
import { api } from '@/lib/api'
import { Plus, BarChart3, Loader2 } from 'lucide-react'
import type { JobApplication, JobStatus } from '@/types'

interface JobTrackerProps {
  jobs?: JobApplication[]
}

const columns: { id: JobStatus; label: string; color: string }[] = [
  { id: 'applied', label: 'Applied', color: 'bg-blue-500' },
  { id: 'interview', label: 'Interview', color: 'bg-yellow-500' },
  { id: 'offer', label: 'Offer', color: 'bg-green-500' },
  { id: 'rejected', label: 'Rejected', color: 'bg-red-500' },
  { id: 'accepted', label: 'Accepted', color: 'bg-purple-500' },
]

function apiJobToJobApplication(job: Record<string, unknown>): JobApplication {
  return {
    id: job.id as string,
    user_id: 'api',
    company: (job.company as string) || '',
    position: (job.title as string) || '',
    location: (job.location as string) || '',
    url: (job.url as string) || undefined,
    salary_range: job.salary_min
      ? `${job.salary_min}-${job.salary_max || ''} ${(job.salary_currency as string) || 'USD'}`.trim()
      : undefined,
    status: (job.status as JobStatus) || 'applied',
    resume_id: (job.resume as string) || undefined,
    notes: (job.notes as string) || '',
    applied_date: (job.applied_at as string) || undefined,
    created_at: (job.created_at as string) || new Date().toISOString(),
    updated_at: (job.updated_at as string) || new Date().toISOString(),
  }
}

function jobApplicationToApiData(job: Partial<JobApplication>) {
  return {
    title: job.position || '',
    company: job.company || '',
    location: job.location || '',
    url: job.url || '',
    status: job.status || 'applied',
    resume: job.resume_id || null,
    notes: job.notes || '',
    applied_at: job.applied_date || null,
  }
}

export function JobTracker({ jobs: initialJobs }: JobTrackerProps) {
  const [jobs, setJobs] = React.useState<JobApplication[]>(initialJobs || [])
  const [isLoading, setIsLoading] = React.useState(!initialJobs)
  const [showForm, setShowForm] = React.useState(false)
  const [editingJob, setEditingJob] = React.useState<JobApplication | null>(null)
  const [search, setSearch] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState<string>('all')
  const [showStats, setShowStats] = React.useState(false)
  const [draggedJob, setDraggedJob] = React.useState<string | null>(null)
  const [page, setPage] = React.useState(1)
  const [totalCount, setTotalCount] = React.useState(0)
  const pageSize = 20

  React.useEffect(() => {
    if (!initialJobs) {
      loadJobs()
    }
  }, [page, search, statusFilter])

  async function loadJobs() {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', String(page))
      if (search) params.set('search', search)
      if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter)
      const data = await api.get<{ results: Record<string, unknown>[]; count: number }>(
        `/jobs/?${params.toString()}`
      )
      setJobs(data.results.map(apiJobToJobApplication))
      setTotalCount(data.count)
    } catch {
      setJobs([])
    }
    setIsLoading(false)
  }

  const jobsByStatus = React.useMemo(() => {
    const map: Record<JobStatus, JobApplication[]> = {
      wishlist: [],
      applied: [],
      interview: [],
      offer: [],
      rejected: [],
      accepted: [],
    }
    jobs.forEach((job) => {
      map[job.status].push(job)
    })
    return map
  }, [jobs])

  const handleDragStart = (jobId: string) => {
    setDraggedJob(jobId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (status: JobStatus) => {
    if (!draggedJob) return
    const job = jobs.find((j) => j.id === draggedJob)
    if (!job) return

    setJobs((prev) =>
      prev.map((j) =>
        j.id === draggedJob ? { ...j, status, updated_at: new Date().toISOString() } : j
      )
    )
    setDraggedJob(null)

    try {
      await api.patch(`/jobs/${draggedJob}/`, { status })
    } catch {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === draggedJob ? { ...j, status: job.status, updated_at: job.updated_at } : j
        )
      )
    }
  }

  const handleSave = async (job: Partial<JobApplication>) => {
    try {
      if (editingJob) {
        const updated = await api.patch<Record<string, unknown>>(
          `/jobs/${editingJob.id}/`,
          jobApplicationToApiData(job)
        )
        setJobs((prev) =>
          prev.map((j) =>
            j.id === editingJob.id ? apiJobToJobApplication(updated) : j
          )
        )
      } else {
        const created = await api.post<Record<string, unknown>>(
          '/jobs/',
          jobApplicationToApiData(job)
        )
        setJobs((prev) => [...prev, apiJobToJobApplication(created)])
      }
    } catch (err) {
      console.error('Failed to save job:', err)
    }
    setShowForm(false)
    setEditingJob(null)
  }

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/jobs/${id}/`)
      setJobs((prev) => prev.filter((j) => j.id !== id))
    } catch (err) {
      console.error('Failed to delete job:', err)
    }
  }

  const handleEdit = (job: JobApplication) => {
    setEditingJob(job)
    setShowForm(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light tracking-tight">Job Tracker</h1>
          <p className="mt-1 text-gray-500">
            Track and manage your job applications.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={() => setShowStats(!showStats)}>
            <BarChart3 className="h-4 w-4" />
            Stats
          </Button>
          <Button className="gap-2" onClick={() => { setEditingJob(null); setShowForm(true) }}>
            <Plus className="h-4 w-4" />
            Add Job
          </Button>
        </div>
      </div>

      {showStats && <JobStats jobs={jobs} />}

      <div className="flex items-center gap-3">
        <SearchInput
          value={search}
          onChange={(v) => { setSearch(v); setPage(1) }}
          placeholder="Search jobs..."
          className="max-w-sm"
        />
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1) }}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {columns.map((col) => (
              <SelectItem key={col.id} value={col.id}>{col.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge variant="secondary">{totalCount} jobs</Badge>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            {search || statusFilter !== 'all'
              ? 'No jobs match your filters.'
              : 'No job applications yet.'}
          </p>
          {!search && statusFilter === 'all' && (
            <Button className="gap-2" onClick={() => { setEditingJob(null); setShowForm(true) }}>
              <Plus className="h-4 w-4" />
              Add Application
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-5">
            {columns.map((col) => (
              <div
                key={col.id}
                className="space-y-2"
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(col.id)}
              >
                <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3">
                  <div className="flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${col.color}`} />
                    <span className="text-sm font-medium">{col.label}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {jobsByStatus[col.id]?.length || 0}
                  </Badge>
                </div>
                <div className="space-y-2 min-h-[200px]">
                  {jobsByStatus[col.id]?.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      onEdit={() => handleEdit(job)}
                      onDelete={() => handleDelete(job.id)}
                      onDragStart={() => handleDragStart(job.id)}
                    />
                  ))}
                </div>
              </div>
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

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingJob ? 'Edit Application' : 'Add Application'}</DialogTitle>
          </DialogHeader>
          <JobForm
            job={editingJob}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditingJob(null) }}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
