'use client'

import dynamic from 'next/dynamic'

const AtsSimulator = dynamic(
  () => import('@/components/ats-simulator/ats-simulator').then(m => ({ default: m.AtsSimulator })),
  { ssr: false, loading: () => <PageLoader /> }
)

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
        <p className="text-sm text-gray-500">Loading ATS Simulator...</p>
      </div>
    </div>
  )
}

export default function AtsSimulatorPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">ATS Simulator</h1>
        <p className="mt-1 text-gray-500">
          See how Applicant Tracking Systems parse and score your resume.
        </p>
      </div>

      <AtsSimulator />
    </div>
  )
}
