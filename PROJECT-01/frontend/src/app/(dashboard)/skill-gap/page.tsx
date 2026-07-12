'use client'

import { SkillGapAnalyzer } from '@/components/skill-gap/skill-gap-analyzer'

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
