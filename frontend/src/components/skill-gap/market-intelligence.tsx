'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import {
  TrendingUp, TrendingDown, DollarSign, Users, Flame, Zap,
  BarChart3, Activity
} from 'lucide-react'
import type { MarketIntelligence } from '@/lib/skill-gap-api'

interface MarketIntelligenceProps {
  data: MarketIntelligence
  missingSkills?: string[]
}

export function MarketIntelligencePanel({ data, missingSkills = [] }: MarketIntelligenceProps) {
  const [activeView, setActiveView] = React.useState<'overview' | 'trends'>('overview')

  const trending_skills = data?.trending_skills ?? []
  const declining_skills = data?.declining_skills ?? []
  const hot_skill_combinations = data?.hot_skill_combinations ?? []

  const demandColor = (data?.demand_score ?? 0) >= 70 ? '#10b981' : (data?.demand_score ?? 0) >= 40 ? '#f59e0b' : '#ef4444'
  const competitionColor: Record<string, { bg: string; text: string; border: string }> = {
    low: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    medium: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
    high: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  }
  const comp = competitionColor[data?.competition_level] || competitionColor.medium

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-blue-500" />
          Market Intelligence
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics Row */}
        <div className="grid gap-4 md:grid-cols-4">
          {/* Demand Score */}
          <div className="rounded-xl border p-4 text-center">
            <Activity className="mx-auto mb-2 h-5 w-5 text-gray-400" />
            <div className="relative mx-auto mb-2 h-16 w-16">
              <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke={demandColor}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${data?.demand_score ?? 0} 100`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold">{data?.demand_score ?? 0}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500">Demand Score</p>
          </div>

          {/* Salary Range */}
          <div className="rounded-xl border p-4 text-center">
            <DollarSign className="mx-auto mb-2 h-5 w-5 text-green-500" />
            <p className="text-sm font-bold text-green-700">{data?.salary_range ?? 'N/A'}</p>
            <p className="mt-1 text-[10px] text-gray-500">Expected Salary</p>
          </div>

          {/* Competition */}
          <div className={`rounded-xl border p-4 text-center ${comp.border} ${comp.bg}`}>
            <Users className={`mx-auto mb-2 h-5 w-5 ${comp.text}`} />
            <Badge className={`${comp.bg} ${comp.text} border-0 capitalize`}>
              {data?.competition_level ?? 'medium'}
            </Badge>
            <p className="mt-1 text-[10px] text-gray-500">Market Competition</p>
          </div>

          {/* Salary Premium */}
          <div className="rounded-xl border border-purple-200 bg-purple-50 p-4 text-center">
            <Flame className="mx-auto mb-2 h-5 w-5 text-purple-500" />
            <p className="text-xs font-medium text-purple-700">{data?.salary_premium_for_missing_skills ?? 'N/A'}</p>
            <p className="mt-1 text-[10px] text-gray-500">Premium for Missing Skills</p>
          </div>
        </div>

        {/* Trending Skills */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-green-200 bg-green-50/50 p-4">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-green-700">
              <TrendingUp className="h-4 w-4" />
              Trending Skills
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {trending_skills.map((skill) => (
                <Badge key={skill} className="bg-green-100 text-green-800 hover:bg-green-200 transition-colors">
                  {skill}
                </Badge>
              ))}
              {trending_skills.length === 0 && (
                <p className="text-xs text-green-600">No trending data available</p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-red-200 bg-red-50/50 p-4">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-red-700">
              <TrendingDown className="h-4 w-4" />
              Declining Skills
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {declining_skills.map((skill) => (
                <Badge key={skill} className="bg-red-100 text-red-800 hover:bg-red-200 transition-colors">
                  {skill}
                </Badge>
              ))}
              {declining_skills.length === 0 && (
                <p className="text-xs text-red-600">No declining data available</p>
              )}
            </div>
          </div>
        </div>

        {/* Hot Skill Combinations */}
        {hot_skill_combinations.length > 0 && (
          <div className="rounded-lg border border-orange-200 bg-orange-50/50 p-4">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-orange-700">
              <Zap className="h-4 w-4" />
              Hot Skill Combinations
            </h4>
            <div className="space-y-2">
              {hot_skill_combinations.map((combo, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 border border-orange-100">
                  <span className="text-xs font-medium text-orange-600">#{i + 1}</span>
                  <span className="text-sm">{combo}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
