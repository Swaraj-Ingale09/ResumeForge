'use client'

import dynamic from 'next/dynamic'

const SkillGapAnalyzer = dynamic(
  () => import('@/components/skill-gap/skill-gap-analyzer').then(m => ({ default: m.SkillGapAnalyzer })),
  { ssr: false, loading: () => <PageLoader /> }
)

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
        <p className="text-sm text-gray-500">Loading Skill Gap Analyzer...</p>
      </div>
    </div>
  )
}

export default function SkillGapPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">AI Skill Gap Analysis</h1>
        <p className="mt-1 text-gray-500">
          AI-powered analysis that extracts skills from your resume, compares against target roles,
          and builds personalized learning roadmaps with market intelligence.
        </p>
      </div>

      <SkillGapAnalyzer />
    </div>
  )
}
