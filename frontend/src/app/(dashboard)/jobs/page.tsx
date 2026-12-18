'use client'

import { JobTracker } from '@/components/jobs/job-tracker'
import { ErrorBoundary } from '@/components/error-boundary'

export default function JobsPage() {
  return (
    <ErrorBoundary>
      <JobTracker />
    </ErrorBoundary>
  )
}
