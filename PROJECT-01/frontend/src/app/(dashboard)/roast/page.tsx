'use client'

import { ResumeRoast } from '@/components/roast/resume-roast'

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
