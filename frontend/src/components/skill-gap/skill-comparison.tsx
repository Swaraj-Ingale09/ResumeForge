'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { GitCompare, CheckCircle2, XCircle, Minus } from 'lucide-react'
import type { MatchedSkill, MissingSkill, RequiredSkill } from '@/lib/skill-gap-api'

interface SkillComparisonProps {
  requiredSkills: RequiredSkill[]
  matchedSkills: MatchedSkill[]
  missingSkills: MissingSkill[]
}

export function SkillComparison({ requiredSkills, matchedSkills, missingSkills }: SkillComparisonProps) {
  const allSkills = requiredSkills.map((req) => {
    const matched = matchedSkills.find((m) => m.name.toLowerCase() === req.name.toLowerCase())
    const missing = missingSkills.find((m) => m.name.toLowerCase() === req.name.toLowerCase())

    return {
      name: req.name,
      category: req.category,
      importance: req.importance,
      required_level: req.required_level,
      status: matched ? 'matched' : missing ? 'missing' : 'unknown',
      user_level: matched?.user_level || 'none',
      gap_assessment: matched?.gap_assessment || null,
      gap_severity: missing?.gap_severity || null,
      priority_score: missing?.priority_score || null,
    }
  })

  const categories = [...new Set(allSkills.map((s) => s.category))].sort()

  const statusIcon = (status: string, gap?: string | null) => {
    if (status === 'matched') {
      const color = gap === 'exceeds' ? 'text-green-500' : gap === 'meets' ? 'text-blue-500' : 'text-yellow-500'
      return <CheckCircle2 className={`h-4 w-4 ${color}`} />
    }
    if (status === 'missing') {
      return <XCircle className="h-4 w-4 text-red-500" />
    }
    return <Minus className="h-4 w-4 text-gray-300" />
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-teal-500" />
          Skill-by-Skill Comparison
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {categories.map((category) => {
          const catSkills = allSkills.filter((s) => s.category === category)
          return (
            <div key={category}>
              <h4 className="mb-2 text-xs font-bold uppercase text-gray-400">{category}</h4>
              <div className="space-y-1">
                {catSkills.map((skill) => (
                  <div
                    key={skill.name}
                    className={`flex items-center gap-3 rounded-lg border p-2.5 transition-colors ${
                      skill.status === 'missing' ? 'border-red-100 bg-red-50/50' : 'hover:bg-gray-50'
                    }`}
                  >
                    {statusIcon(skill.status, skill.gap_assessment)}
                    <span className="flex-1 text-sm font-medium">{skill.name}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {skill.importance}
                    </Badge>
                    <span className="text-[10px] text-gray-500">
                      {skill.status === 'matched'
                        ? `${skill.user_level} → ${skill.required_level}`
                        : skill.status === 'missing'
                        ? `Need: ${skill.required_level}`
                        : '—'}
                    </span>
                    {skill.gap_severity && (
                      <Badge className={`text-[10px] ${
                        skill.gap_severity === 'critical_gap' ? 'bg-red-100 text-red-700' :
                        skill.gap_severity === 'significant_gap' ? 'bg-orange-100 text-orange-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {skill.gap_severity.replace('_', ' ')}
                      </Badge>
                    )}
                    {skill.gap_assessment && (
                      <Badge className={`text-[10px] ${
                        skill.gap_assessment === 'exceeds' ? 'bg-green-100 text-green-700' :
                        skill.gap_assessment === 'meets' ? 'bg-blue-100 text-blue-700' :
                        skill.gap_assessment === 'approaching' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {skill.gap_assessment}
                      </Badge>
                    )}
                    {skill.priority_score != null && (
                      <span className="text-[10px] font-medium text-gray-500">
                        P:{skill.priority_score}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
