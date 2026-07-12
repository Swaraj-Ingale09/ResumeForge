'use client'
import React, { useMemo } from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { analyzeATS, type ATSScore } from '@/lib/ats-engine'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react'

export function ATSScorePanel() {
  const { currentResume } = useResumeStore()

  const atsScore = useMemo(() => {
    if (!currentResume) return null
    return analyzeATS(currentResume)
  }, [currentResume])

  if (!atsScore) return null

  return (
    <div className="space-y-4">
      {/* Overall Score */}
      <div className="text-center">
        <div className="relative inline-flex items-center justify-center">
          <svg className="h-24 w-24" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" strokeWidth="8" />
            <circle
              cx="50" cy="50" r="45" fill="none"
              stroke={atsScore.overall >= 80 ? '#16a34a' : atsScore.overall >= 60 ? '#ea580c' : '#dc2626'}
              strokeWidth="8"
              strokeDasharray={`${atsScore.overall * 2.83} 283`}
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
            />
          </svg>
          <div className="absolute text-center">
            <div className="text-2xl font-bold">{atsScore.overall}</div>
            <div className="text-xs text-gray-500">/ 100</div>
          </div>
        </div>
        <p className="mt-2 text-sm font-medium">
          {atsScore.overall >= 80 ? 'Excellent ATS Score' :
           atsScore.overall >= 60 ? 'Good - Room to Improve' :
           'Needs Improvement'}
        </p>
      </div>

      {/* Score Breakdown */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold">Score Breakdown</h4>
        {Object.entries(atsScore.breakdown).map(([key, value]) => (
          <div key={key}>
            <div className="flex justify-between text-xs mb-1">
              <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
              <span>{value}%</span>
            </div>
            <Progress value={value} className="h-1.5" />
          </div>
        ))}
      </div>

      {/* Issues */}
      {atsScore.issues.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold mb-2">Issues Found</h4>
          <div className="space-y-2">
            {atsScore.issues.map((issue, i) => (
              <div key={i} className={`rounded-lg border p-3 text-sm ${
                issue.severity === 'critical' ? 'border-red-200 bg-red-50' :
                issue.severity === 'warning' ? 'border-orange-200 bg-orange-50' :
                'border-gray-200 bg-gray-50'
              }`}>
                <div className="flex items-start gap-2">
                  {issue.severity === 'critical' ? <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" /> :
                   issue.severity === 'warning' ? <AlertTriangle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" /> :
                   <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />}
                  <div>
                    <p className="font-medium">{issue.category}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{issue.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {atsScore.suggestions.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold mb-2">Improvements</h4>
          <div className="space-y-2">
            {atsScore.suggestions.map((s, i) => (
              <div key={i} className={`rounded-lg border p-3 text-sm ${
                s.impact === 'high' ? 'border-red-200 bg-red-50' :
                s.impact === 'medium' ? 'border-orange-200 bg-orange-50' :
                'border-gray-200 bg-gray-50'
              }`}>
                <div className="flex items-start gap-2">
                  {s.impact === 'high' ? <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" /> :
                   s.impact === 'medium' ? <AlertTriangle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" /> :
                   <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />}
                  <div>
                    <p className="font-medium">{s.title}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{s.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
