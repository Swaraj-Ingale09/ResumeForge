'use client'

import { RoadmapGenerator } from '@/components/career-roadmap/roadmap-generator'

export default function CareerRoadmapPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">Career Roadmap</h1>
        <p className="mt-1 text-gray-500">
          Generate a personalized learning path from your current role to your dream job.
        </p>
      </div>

      <RoadmapGenerator />
    </div>
  )
}
