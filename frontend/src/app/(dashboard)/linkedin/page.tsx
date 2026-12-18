'use client'

import { LinkedInOptimizer } from '@/components/linkedin/linkedin-optimizer'

export default function LinkedInPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">LinkedIn Optimizer</h1>
        <p className="mt-1 text-gray-500">
          Analyze and optimize your LinkedIn profile to attract more recruiters and opportunities.
        </p>
      </div>

      <LinkedInOptimizer />
    </div>
  )
}
