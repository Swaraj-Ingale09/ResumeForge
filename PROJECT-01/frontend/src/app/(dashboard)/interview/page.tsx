'use client'

import { InterviewCoach } from '@/components/interview/interview-coach'

export default function InterviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">AI Interview Coach</h1>
        <p className="mt-1 text-gray-500">
          Practice interview questions, get real-time feedback, and improve your interview skills.
        </p>
      </div>

      <InterviewCoach />
    </div>
  )
}
