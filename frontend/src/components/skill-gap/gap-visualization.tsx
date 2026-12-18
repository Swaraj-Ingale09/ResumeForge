'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import {
  TrendingUp, CheckCircle2, XCircle, AlertCircle, Zap, Target,
  ArrowRight, Clock, Shield, Flame, ChevronDown, ChevronUp
} from 'lucide-react'
import { RadarChart } from './radar-chart'
import type {
  SkillGapAnalysisResponse,
  MatchedSkill,
  MissingSkill,
} from '@/lib/skill-gap-api'

interface GapVisualizationProps {
  analysis: SkillGapAnalysisResponse
}

function severityColor(s: string) {
  const map: Record<string, string> = {
    critical_gap: 'text-red-600',
    significant_gap: 'text-orange-600',
    minor_gap: 'text-yellow-600',
  }
  return map[s] || 'text-gray-600'
}

export function GapVisualization({ analysis }: GapVisualizationProps) {
  const [expandedPriority, setExpandedPriority] = React.useState(true)

  const matchPercentage = analysis.overall_match ?? 0
  const matched_skills = analysis.matched_skills ?? []
  const missing_skills = analysis.missing_skills ?? []
  const nice_to_have_skills = analysis.nice_to_have_skills ?? []
  const radar_scores = analysis.radar_scores ?? {}
  const priority_matrix = analysis.priority_matrix ?? {}
  const highImpactLowEffort = priority_matrix.high_impact_low_effort ?? []
  const highImpactHighEffort = priority_matrix.high_impact_high_effort ?? []
  const lowImpactLowEffort = priority_matrix.low_impact_low_effort ?? []
  const lowImpactHighEffort = priority_matrix.low_impact_high_effort ?? []

  const skillDemandData = [
    ...matched_skills.map((s) => ({
      name: s.name,
      value: s.gap_assessment === 'exceeds' ? 95 : s.gap_assessment === 'meets' ? 80 : s.gap_assessment === 'approaching' ? 60 : 40,
      type: 'matched' as const,
    })),
    ...missing_skills.map((s) => ({
      name: s.name,
      value: s.priority_score,
      type: 'missing' as const,
    })),
  ].sort((a, b) => b.value - a.value)

  const gapSeverityCount = {
    critical_gap: missing_skills.filter((s) => s.gap_severity === 'critical_gap').length,
    significant_gap: missing_skills.filter((s) => s.gap_severity === 'significant_gap').length,
    minor_gap: missing_skills.filter((s) => s.gap_severity === 'minor_gap').length,
  }

  const priorityColor = (p: string) => {
    const map: Record<string, string> = {
      critical: 'bg-red-100 text-red-700 border-red-200',
      important: 'bg-orange-100 text-orange-700 border-orange-200',
      nice_to_have: 'bg-blue-100 text-blue-700 border-blue-200',
    }
    return map[p] || 'bg-gray-100 text-gray-700'
  }

  const getGapAssessmentIcon = (assessment: string) => {
    switch (assessment) {
      case 'exceeds': return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case 'meets': return <CheckCircle2 className="h-4 w-4 text-blue-500" />
      case 'approaching': return <AlertCircle className="h-4 w-4 text-yellow-500" />
      case 'needs_work': return <XCircle className="h-4 w-4 text-red-500" />
      default: return <AlertCircle className="h-4 w-4 text-gray-400" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Executive Summary */}
      {analysis.executive_summary && (
        <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-violet-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-purple-100 p-2">
                <Zap className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-purple-800">AI Analysis Summary</h3>
                <p className="mt-1 text-sm text-purple-700">{analysis.executive_summary}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Overall Match + Radar */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Overall Match
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Score circle */}
            <div className="flex items-center justify-center">
              <div className="relative">
                <svg width={160} height={160} viewBox="0 0 160 160">
                  <circle cx={80} cy={80} r={70} fill="none" stroke="#e5e7eb" strokeWidth={12} />
                  <circle
                    cx={80}
                    cy={80}
                    r={70}
                    fill="none"
                    stroke={matchPercentage >= 70 ? '#10b981' : matchPercentage >= 40 ? '#f59e0b' : '#ef4444'}
                    strokeWidth={12}
                    strokeLinecap="round"
                    strokeDasharray={`${(matchPercentage / 100) * 440} 440`}
                    transform="rotate(-90 80 80)"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold">{matchPercentage}%</span>
                  <span className="text-xs text-gray-500">Match</span>
                </div>
              </div>
            </div>

            {/* Summary badges */}
            <div className="flex flex-wrap justify-center gap-3">
              <div className="flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1.5">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-700">{matched_skills.length} Matched</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1.5">
                <XCircle className="h-4 w-4 text-red-600" />
                <span className="text-sm font-medium text-red-700">{missing_skills.length} Missing</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1.5">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">{nice_to_have_skills.length} Nice to Have</span>
              </div>
            </div>

            {/* Gap severity */}
            {gapSeverityCount.critical_gap > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="h-4 w-4 text-red-500" />
                  <span className="font-medium text-red-700">
                    {gapSeverityCount.critical_gap} Critical Gap{gapSeverityCount.critical_gap > 1 ? 's' : ''}
                  </span>
                  <span className="text-red-500">— These skills are essential for the role</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skill Dimensions</CardTitle>
          </CardHeader>
          <CardContent>
            {radar_scores && (
              <RadarChart
                scores={radar_scores}
                size={280}
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Priority Matrix */}
      {priority_matrix && (
        <Card>
          <CardHeader>
            <button
              className="flex w-full items-center justify-between text-left"
              onClick={() => setExpandedPriority(!expandedPriority)}
            >
              <CardTitle className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" />
                Priority Matrix
              </CardTitle>
              {expandedPriority ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </CardHeader>
          {expandedPriority && (
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border-2 border-green-200 bg-green-50 p-4">
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-green-700">
                    <Zap className="h-4 w-4" />
                    High Impact, Low Effort — Learn First
                  </h4>
                  {highImpactLowEffort.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {highImpactLowEffort.map((s) => (
                        <Badge key={s} className="bg-green-200 text-green-800">{s}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-green-600">None identified</p>
                  )}
                </div>
                <div className="rounded-lg border-2 border-orange-200 bg-orange-50 p-4">
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-orange-700">
                    <Target className="h-4 w-4" />
                    High Impact, High Effort — Plan For
                  </h4>
                  {highImpactHighEffort.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {highImpactHighEffort.map((s) => (
                        <Badge key={s} className="bg-orange-200 text-orange-800">{s}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-orange-600">None identified</p>
                  )}
                </div>
                <div className="rounded-lg border-2 border-blue-200 bg-blue-50 p-4">
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-blue-700">
                    <Clock className="h-4 w-4" />
                    Low Impact, Low Effort — Quick Wins
                  </h4>
                  {lowImpactLowEffort.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {lowImpactLowEffort.map((s) => (
                        <Badge key={s} className="bg-blue-200 text-blue-800">{s}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-blue-600">None identified</p>
                  )}
                </div>
                <div className="rounded-lg border-2 border-gray-200 bg-gray-50 p-4">
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-600">
                    Low Impact, High Effort — Deprioritize
                  </h4>
                  {lowImpactHighEffort.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {lowImpactHighEffort.map((s) => (
                        <Badge key={s} className="bg-gray-200 text-gray-700">{s}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500">None identified</p>
                  )}
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {/* Skill Priority Ranking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Skill Priority Ranking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillDemandData} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value, name, props) => [
                    `${value}/100`,
                    props?.payload?.type === 'matched' ? 'Current Level' : 'Priority',
                  ]}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
                  {skillDemandData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.type === 'matched'
                          ? entry.value >= 80
                            ? '#10b981'
                            : entry.value >= 60
                            ? '#f59e0b'
                            : '#ef4444'
                          : entry.value >= 80
                          ? '#dc2626'
                          : entry.value >= 60
                          ? '#ea580c'
                          : '#f59e0b'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Skill Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Skill Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {matched_skills.map((skill) => (
            <SkillRow key={skill.name} skill={skill} type="matched" />
          ))}
          {missing_skills.map((skill) => (
            <MissingSkillRow key={skill.name} skill={skill} />
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function SkillRow({ skill, type }: { skill: MatchedSkill; type: 'matched' }) {
  const assessmentColors: Record<string, string> = {
    exceeds: 'bg-green-500',
    meets: 'bg-blue-500',
    approaching: 'bg-yellow-500',
    needs_work: 'bg-red-500',
  }
  const widths: Record<string, number> = {
    exceeds: 100,
    meets: 80,
    approaching: 60,
    needs_work: 40,
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border p-3 hover:bg-gray-50 transition-colors">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{skill.name}</span>
          <Badge variant="outline" className="text-[10px]">{skill.category}</Badge>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full ${assessmentColors[skill.gap_assessment] || 'bg-gray-400'}`}
              style={{ width: `${widths[skill.gap_assessment] || 50}%` }}
            />
          </div>
          <span className="text-[10px] capitalize text-gray-500">
            {skill.user_level} → {skill.required_level}
          </span>
        </div>
      </div>
      <Badge className={`text-[10px] ${
        skill.gap_assessment === 'exceeds' ? 'bg-green-100 text-green-700' :
        skill.gap_assessment === 'meets' ? 'bg-blue-100 text-blue-700' :
        skill.gap_assessment === 'approaching' ? 'bg-yellow-100 text-yellow-700' :
        'bg-red-100 text-red-700'
      }`}>
        {skill.gap_assessment.replace('_', ' ')}
      </Badge>
    </div>
  )
}

function MissingSkillRow({ skill }: { skill: MissingSkill }) {
  const severityIcons: Record<string, React.ReactNode> = {
    critical_gap: <XCircle className="h-4 w-4 text-red-500" />,
    significant_gap: <AlertCircle className="h-4 w-4 text-orange-500" />,
    minor_gap: <AlertCircle className="h-4 w-4 text-yellow-500" />,
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-red-100 bg-red-50/30 p-3 hover:bg-red-50 transition-colors">
      {severityIcons[skill.gap_severity] || <AlertCircle className="h-4 w-4 text-gray-400" />}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{skill.name}</span>
          <Badge variant="outline" className="text-[10px]">{skill.category}</Badge>
          <Badge className={`text-[10px] ${
            skill.importance === 'critical' ? 'bg-red-100 text-red-700' :
            skill.importance === 'important' ? 'bg-orange-100 text-orange-700' :
            'bg-blue-100 text-blue-700'
          }`}>
            {skill.importance}
          </Badge>
        </div>
        <div className="mt-1 flex items-center gap-3 text-[10px] text-gray-500">
          <span className={severityColor(skill.gap_severity)}>
            {skill.gap_severity.replace('_', ' ')}
          </span>
          <span>Priority: {skill.priority_score}/100</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {skill.estimated_learning_time}
          </span>
          <span>Difficulty: {skill.difficulty}</span>
        </div>
      </div>
      <div className="text-right">
        <div className="text-xs text-gray-500">Career Impact</div>
        <div className="text-sm font-medium">{skill.career_impact}</div>
      </div>
    </div>
  )
}
