'use client'

import dynamic from 'next/dynamic'

const SalaryCoach = dynamic(
  () => import('@/components/salary-coach/salary-coach').then(m => ({ default: m.SalaryCoach })),
  { ssr: false, loading: () => <PageLoader /> }
)

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
        <p className="text-sm text-gray-500">Loading Salary Coach...</p>
      </div>
    </div>
  )
}

export default function SalaryCoachPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">Salary Negotiation Coach</h1>
        <p className="mt-1 text-gray-500">
          AI-powered negotiation scripts, market intelligence, and practice mode
          to help you negotiate the best possible offer.
        </p>
      </div>

      <SalaryCoach />
    </div>
  )
}
