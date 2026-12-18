'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download, FileText, FileSpreadsheet } from 'lucide-react'
import type { SkillGapAnalysisResponse } from '@/lib/skill-gap-api'

interface ExportReportProps {
  analysis: SkillGapAnalysisResponse
}

export function ExportReport({ analysis }: ExportReportProps) {
  const exportCSV = () => {
    const rows: string[] = [
      'Skill,Category,Status,Importance,Priority Score,Gap Severity,Estimated Time,Career Impact',
    ]

    ;(analysis.matched_skills ?? []).forEach((s) => {
      rows.push(`"${s.name}","${s.category}","Matched (${s.gap_assessment})","-","-","-","-","-"`)
    })

    ;(analysis.missing_skills ?? []).forEach((s) => {
      rows.push(
        `"${s.name}","${s.category}","Missing","${s.importance}",${s.priority_score},"${s.gap_severity}","${s.estimated_learning_time}","${s.career_impact}"`
      )
    })

    ;(analysis.nice_to_have_skills ?? []).forEach((s) => {
      rows.push(`"${s.name}","${s.category}","Nice to Have","-",${s.priority_score},"-","${s.estimated_learning_time}","-"`)
    })

    const csv = rows.join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `skill-gap-analysis-${(analysis.target_role || 'analysis').replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const exportJSON = () => {
    const report = {
      generated_at: new Date().toISOString(),
      target_role: analysis.target_role,
      overall_match: analysis.overall_match,
      executive_summary: analysis.executive_summary,
      radar_scores: analysis.radar_scores,
      matched_skills: analysis.matched_skills,
      missing_skills: analysis.missing_skills,
      nice_to_have_skills: analysis.nice_to_have_skills,
      priority_matrix: analysis.priority_matrix,
      career_trajectory: analysis.career_trajectory,
      market_intelligence: analysis.market_intelligence,
    }

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `skill-gap-report-${(analysis.target_role || 'analysis').replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-5 w-5 text-gray-500" />
          Export Report
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-3">
          <Button variant="outline" onClick={exportCSV} className="gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={exportJSON} className="gap-2">
            <FileText className="h-4 w-4" />
            Export JSON
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
