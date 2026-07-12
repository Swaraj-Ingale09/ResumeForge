'use client'
import React, { useState, useMemo } from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { ROLE_SUGGESTIONS, getAllRoles, type RoleSuggestion } from '@/lib/role-suggestions'
import { optimizeBullet } from '@/lib/content-optimizer'
import { getHighImpactTrends, type ResumeTrend } from '@/lib/resume-trends'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sparkles, TrendingUp, Zap, ArrowRight, Check, Copy } from 'lucide-react'

export function AISuggestionsPanel() {
  const { currentResume } = useResumeStore()
  const [selectedRole, setSelectedRole] = useState<string>('')
  const [bulletInput, setBulletInput] = useState('')
  const [bulletResult, setBulletResult] = useState<ReturnType<typeof optimizeBullet> | null>(null)

  const roleSuggestion = useMemo(() => {
    if (!selectedRole) return null
    return ROLE_SUGGESTIONS[selectedRole] || null
  }, [selectedRole])

  const trends = useMemo(() => getHighImpactTrends(), [])
  const roles = useMemo(() => getAllRoles(), [])

  const handleOptimizeBullet = () => {
    if (!bulletInput.trim()) return
    const result = optimizeBullet(bulletInput, selectedRole || undefined)
    setBulletResult(result)
  }

  const handleCopySuggestion = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <Tabs defaultValue="role" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="role">By Role</TabsTrigger>
        <TabsTrigger value="bullets">Improve Bullets</TabsTrigger>
        <TabsTrigger value="trends">2026 Trends</TabsTrigger>
      </TabsList>

      {/* Role-based suggestions */}
      <TabsContent value="role" className="space-y-4">
        <Select value={selectedRole} onValueChange={setSelectedRole}>
          <SelectTrigger>
            <SelectValue placeholder="Select your target role..." />
          </SelectTrigger>
          <SelectContent>
            {roles.map((role) => (
              <SelectItem key={role} value={role}>{role}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {roleSuggestion && (
          <div className="space-y-4">
            {/* Demand badge */}
            <div className="flex items-center gap-2">
              <Badge variant={roleSuggestion.demandLevel === 'high' ? 'default' : 'secondary'}>
                {roleSuggestion.demandLevel === 'high' ? 'High Demand' :
                 roleSuggestion.demandLevel === 'medium' ? 'Medium Demand' : 'Niche Market'}
              </Badge>
              <span className="text-xs text-gray-500">{roleSuggestion.salaryRange}</span>
            </div>

            {/* Summary Templates */}
            <div>
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> Summary Templates
              </h4>
              <div className="space-y-2">
                {roleSuggestion.summaryTemplates.map((template, i) => (
                  <div key={i} className="rounded-lg border p-3 text-sm">
                    <p className="text-gray-600">{template}</p>
                    <Button variant="ghost" size="sm" className="mt-2 h-7 text-xs" onClick={() => handleCopySuggestion(template)}>
                      <Copy className="h-3 w-3 mr-1" /> Copy
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Bullet Templates */}
            <div>
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
                <Zap className="h-3 w-3" /> Bullet Templates
              </h4>
              <div className="space-y-2">
                {roleSuggestion.bulletTemplates.map((template, i) => (
                  <div key={i} className="rounded-lg border p-3 text-sm flex items-start justify-between">
                    <p className="text-gray-600 flex-1">{template}</p>
                    <Button variant="ghost" size="sm" className="h-7 text-xs shrink-0" onClick={() => handleCopySuggestion(template)}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div>
              <h4 className="text-sm font-semibold mb-2">Recommended Skills</h4>
              <div className="flex flex-wrap gap-1">
                {roleSuggestion.skillsToInclude.map((skill) => (
                  <Badge key={skill} variant="outline" className="text-xs">{skill}</Badge>
                ))}
              </div>
            </div>

            {/* Common Mistakes */}
            <div>
              <h4 className="text-sm font-semibold mb-2 text-red-600">Common Mistakes</h4>
              <ul className="space-y-1">
                {roleSuggestion.commonMistakes.map((mistake, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1">
                    <span className="text-red-500 mt-0.5">-</span> {mistake}
                  </li>
                ))}
              </ul>
            </div>

            {/* ATS Tips */}
            <div>
              <h4 className="text-sm font-semibold mb-2 text-green-600">ATS Tips</h4>
              <ul className="space-y-1">
                {roleSuggestion.atsTips.map((tip, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1">
                    <Check className="h-3 w-3 text-green-500 mt-0.5 shrink-0" /> {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </TabsContent>

      {/* Bullet Optimizer */}
      <TabsContent value="bullets" className="space-y-4">
        <div>
          <label className="text-sm font-medium">Enter a bullet point to optimize:</label>
          <Textarea
            value={bulletInput}
            onChange={(e) => setBulletInput(e.target.value)}
            placeholder="e.g., Responsible for managing a team of developers..."
            className="mt-1"
          />
          <Button onClick={handleOptimizeBullet} className="mt-2 gap-2" size="sm">
            <Sparkles className="h-3 w-3" /> Optimize Bullet
          </Button>
        </div>

        {bulletResult && (
          <div className="space-y-3">
            {/* Score */}
            <div className="flex items-center gap-3">
              <div className={`h-12 w-12 rounded-full flex items-center justify-center text-white font-bold ${
                bulletResult.score >= 80 ? 'bg-green-500' :
                bulletResult.score >= 60 ? 'bg-orange-500' : 'bg-red-500'
              }`}>
                {bulletResult.score}
              </div>
              <div>
                <p className="text-sm font-medium">Bullet Score</p>
                <p className="text-xs text-gray-500">
                  {bulletResult.score >= 80 ? 'Strong bullet!' :
                   bulletResult.score >= 60 ? 'Good start, room to improve' :
                   'Needs significant improvement'}
                </p>
              </div>
            </div>

            {/* Original */}
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="text-xs font-medium text-red-700 mb-1">Original</p>
              <p className="text-sm text-gray-700">{bulletResult.original}</p>
            </div>

            {/* Optimized */}
            <div className="rounded-lg border border-green-200 bg-green-50 p-3">
              <p className="text-xs font-medium text-green-700 mb-1">Optimized</p>
              <p className="text-sm text-gray-700">{bulletResult.optimized}</p>
            </div>

            {/* Suggestions */}
            {bulletResult.suggestions.length > 0 && (
              <div>
                <p className="text-xs font-medium mb-1">Suggestions:</p>
                <ul className="space-y-1">
                  {bulletResult.suggestions.map((s, i) => (
                    <li key={i} className="text-xs text-gray-600 flex items-start gap-1">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </TabsContent>

      {/* 2026 Trends */}
      <TabsContent value="trends" className="space-y-3">
        <p className="text-xs text-gray-500">High-impact resume trends for 2026</p>
        {trends.map((trend) => (
          <div key={trend.id} className="rounded-lg border p-3">
            <div className="flex items-start justify-between mb-1">
              <h4 className="text-sm font-semibold">{trend.title}</h4>
              <Badge variant={trend.impact === 'high' ? 'default' : 'secondary'} className="text-xs shrink-0">
                {trend.impact} impact
              </Badge>
            </div>
            <p className="text-xs text-gray-600 mb-2">{trend.description}</p>
            <ul className="space-y-1">
              {trend.actionItems.map((item, i) => (
                <li key={i} className="text-xs text-gray-500 flex items-start gap-1">
                  <TrendingUp className="h-3 w-3 mt-0.5 shrink-0 text-blue-500" /> {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </TabsContent>
    </Tabs>
  )
}
