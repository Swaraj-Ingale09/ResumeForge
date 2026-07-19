'use client'

import dynamic from 'next/dynamic'

const ResumeBattle = dynamic(
  () => import('@/components/battle/resume-battle').then(m => ({ default: m.ResumeBattle })),
  { ssr: false, loading: () => <PageLoader /> }
)

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
        <p className="text-sm text-gray-500">Loading Resume Battle...</p>
      </div>
    </div>
  )
}

export default function BattlePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">Resume Battle</h1>
        <p className="mt-1 text-gray-500">
          Compare two resumes head-to-head and see which one comes out on top.
        </p>
      </div>

      <ResumeBattle />
    </div>
  )
}
