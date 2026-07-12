'use client'

import * as React from 'react'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Pencil, Trash2, ExternalLink, MapPin, Calendar } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { JobApplication } from '@/types'

interface JobCardProps {
  job: JobApplication
  onEdit: () => void
  onDelete: () => void
  onDragStart: () => void
}

const statusVariants: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'destructive'> = {
  applied: 'secondary',
  interview: 'warning',
  offer: 'success',
  rejected: 'destructive',
  accepted: 'default',
}

export function JobCard({ job, onEdit, onDelete, onDragStart }: JobCardProps) {
  const companyInitial = job.company.charAt(0).toUpperCase()

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        onDragStart()
      }}
      className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm cursor-grab active:cursor-grabbing transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-bold text-gray-600">
            {companyInitial}
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold truncate">{job.position}</h4>
            <p className="text-xs text-gray-500">{job.company}</p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className="shrink-0 rounded p-1 text-gray-400 hover:text-black hover:bg-gray-100 transition-colors">
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            {job.url && (
              <DropdownMenuItem onClick={() => window.open(job.url, '_blank')}>
                <ExternalLink className="mr-2 h-4 w-4" />
                View Posting
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onClick={onDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {job.location}
        </span>
        {job.applied_date && (
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {formatDate(job.applied_date, 'MMM d')}
          </span>
        )}
      </div>

      {job.salary_range && (
        <p className="mt-2 text-xs font-medium text-green-600">{job.salary_range}</p>
      )}

      {job.notes && (
        <p className="mt-2 text-xs text-gray-500 line-clamp-2">{job.notes}</p>
      )}
    </div>
  )
}
