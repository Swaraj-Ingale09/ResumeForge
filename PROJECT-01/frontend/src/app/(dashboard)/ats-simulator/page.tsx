'use client'

import { AtsSimulator } from '@/components/ats-simulator/ats-simulator'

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
