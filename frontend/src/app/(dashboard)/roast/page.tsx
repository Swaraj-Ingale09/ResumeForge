'use client'

import dynamic from 'next/dynamic'

const ResumeRoast = dynamic(
  () => import('@/components/roast/resume-roast').then(m => ({ default: m.ResumeRoast })),
  { ssr: false, loading: () => <PageLoader /> }
)

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
        <p className="text-sm text-gray-500">Loading Resume Roast...</p>
      </div>
    </div>
  )
}

export default function RoastPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">Resume Roast</h1>
        <p className="mt-1 text-gray-500">
          Get brutally honest feedback on your resume. Prepare for some tough love!
        </p>
      </div>

      <ResumeRoast />
    </div>
  )
}
