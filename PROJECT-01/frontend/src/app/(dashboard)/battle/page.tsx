'use client'

import { ResumeBattle } from '@/components/battle/resume-battle'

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
