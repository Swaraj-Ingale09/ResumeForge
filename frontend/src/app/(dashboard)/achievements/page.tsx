'use client'

import { AchievementGenerator } from '@/components/achievement/achievement-generator'

export default function AchievementsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">Achievement Generator</h1>
        <p className="mt-1 text-gray-500">
          Transform your raw project descriptions into powerful, quantified resume bullets.
        </p>
      </div>

      <AchievementGenerator />
    </div>
  )
}
