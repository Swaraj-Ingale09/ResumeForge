'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BookOpen, Video, Lightbulb, Clock, ExternalLink, Plus, ChevronDown, ChevronUp, Target, Zap } from 'lucide-react'
import { useUIStore } from '@/stores/ui-store'
import { useSkillGapStore } from '@/stores/skill-gap-store'
import type { MissingSkill } from '@/lib/skill-gap-api'

interface LearningRecommendationsProps {
  missingSkills: MissingSkill[]
  learningPlan?: {
    total_estimated_time: string
    weekly_commitment_hours: number
    phases: Array<{
      phase: number
      name: string
      duration: string
      skills: string[]
      goal: string
    }>
  }
}

export function LearningRecommendations({ missingSkills, learningPlan }: LearningRecommendationsProps) {
  const [expandedSkills, setExpandedSkills] = React.useState<Set<string>>(new Set())
  const [activePhase, setActivePhase] = React.useState<number | null>(null)
  const { addToast } = useUIStore()
  const { createProgress, progress } = useSkillGapStore()

  const toggleExpand = (skill: string) => {
    setExpandedSkills((prev) => {
      const next = new Set(prev)
      if (next.has(skill)) next.delete(skill)
      else next.add(skill)
      return next
    })
  }

  const addToRoadmap = async (skill: MissingSkill) => {
    await createProgress({
      skill_name: skill.name,
      category: skill.category,
      target_level: skill.required_level,
    })
    addToast({ title: `${skill.name} added to learning roadmap`, variant: 'success' })
  }

  const getPriorityColor = (importance: string) => {
    const map: Record<string, string> = {
      critical: 'bg-red-100 text-red-700 border-red-200',
      important: 'bg-orange-100 text-orange-700 border-orange-200',
      nice_to_have: 'bg-blue-100 text-blue-700 border-blue-200',
    }
    return map[importance] || 'bg-gray-100 text-gray-700'
  }

  const getDifficultyColor = (difficulty: string) => {
    const map: Record<string, string> = {
      easy: 'bg-green-100 text-green-700',
      moderate: 'bg-yellow-100 text-yellow-700',
      hard: 'bg-red-100 text-red-700',
    }
    return map[difficulty] || 'bg-gray-100 text-gray-700'
  }

  // Sort by priority score
  const sortedSkills = [...missingSkills].sort((a, b) => b.priority_score - a.priority_score)

  return (
    <div className="space-y-4">
      {/* Learning Plan Overview */}
      {learningPlan && (
        <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-indigo-500" />
              AI Learning Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-white px-4 py-2 border border-indigo-100">
                <p className="text-[10px] text-gray-500">Total Duration</p>
                <p className="text-lg font-bold text-indigo-700">{learningPlan.total_estimated_time}</p>
              </div>
              <div className="rounded-lg bg-white px-4 py-2 border border-indigo-100">
                <p className="text-[10px] text-gray-500">Weekly Commitment</p>
                <p className="text-lg font-bold text-indigo-700">{learningPlan.weekly_commitment_hours}h/week</p>
              </div>
              <div className="rounded-lg bg-white px-4 py-2 border border-indigo-100">
                <p className="text-[10px] text-gray-500">Phases</p>
                <p className="text-lg font-bold text-indigo-700">{learningPlan.phases?.length ?? 0}</p>
              </div>
            </div>

            {/* Phase Timeline */}
            <div className="space-y-2">
              {(learningPlan.phases ?? []).map((phase) => (
                <button
                  key={phase.phase}
                  onClick={() => setActivePhase(activePhase === phase.phase ? null : phase.phase)}
                  className={`w-full rounded-lg border p-3 text-left transition-all ${
                    activePhase === phase.phase
                      ? 'border-indigo-300 bg-white shadow-sm'
                      : 'border-gray-200 bg-white/50 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                        activePhase === phase.phase ? 'bg-indigo-500 text-white' : 'bg-indigo-100 text-indigo-700'
                      }`}>
                        {phase.phase}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{phase.name}</p>
                        <p className="text-[10px] text-gray-500">{phase.duration} — {phase.goal}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">{phase.skills?.length ?? 0} skills</Badge>
                      {activePhase === phase.phase ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </div>
                  {activePhase === phase.phase && (
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t pt-3">
                      {(phase.skills ?? []).map((skill, skillIdx) => (
                        <Badge key={`${phase.phase}-${skill}-${skillIdx}`} className="bg-indigo-100 text-indigo-700 text-[10px]">{skill}</Badge>
                      ))}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Skill Learning Paths */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {sortedSkills.length} skill{sortedSkills.length !== 1 ? 's' : ''} to learn — ranked by priority
        </p>
      </div>

      {sortedSkills.map((skill, index) => {
        const isExpanded = expandedSkills.has(skill.name)
        const existingProgress = progress.find(
          (p) => p.skill_name.toLowerCase() === skill.name.toLowerCase()
        )

        return (
          <Card key={`${skill.name}-${skill.category}-${index}`} className="overflow-hidden">
            <CardContent className="p-0">
              <button
                className="flex w-full items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                onClick={() => toggleExpand(skill.name)}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 to-red-100 text-sm font-bold text-orange-700">
                    {skill.priority_score}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold">{skill.name}</h3>
                      <Badge className={`text-[10px] ${getPriorityColor(skill.importance)}`}>
                        {skill.importance}
                      </Badge>
                      <Badge className={`text-[10px] ${getDifficultyColor(skill.difficulty)}`}>
                        {skill.difficulty}
                      </Badge>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {skill.estimated_learning_time}
                      </span>
                      <span>Priority: {skill.priority_score}/100</span>
                      {skill.prerequisites.length > 0 && (
                        <span className="text-orange-500">
                          Prereqs: {skill.prerequisites.join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {existingProgress && (
                    <Badge className={`text-[10px] ${
                      existingProgress.status === 'completed' ? 'bg-green-100 text-green-700' :
                      existingProgress.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {existingProgress.status.replace('_', ' ')}
                    </Badge>
                  )}
                  {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t p-4 space-y-4">
                  {/* Career Impact */}
                  <div className="rounded-lg bg-gradient-to-r from-orange-50 to-red-50 p-3 border border-orange-100">
                    <div className="flex items-center gap-2 text-sm">
                      <Zap className="h-4 w-4 text-orange-500" />
                      <span className="font-medium text-orange-700">Career Impact:</span>
                      <span className="text-orange-600">{skill.career_impact}</span>
                    </div>
                    <p className="mt-1 text-xs text-orange-600">
                      From <span className="font-medium">{skill.current_level || 'none'}</span> to{' '}
                      <span className="font-medium">{skill.required_level}</span>
                    </p>
                  </div>

                  {/* Add to Roadmap */}
                  <Button
                    variant={existingProgress ? 'outline' : 'default'}
                    size="sm"
                    className="w-full gap-2"
                    onClick={() => addToRoadmap(skill)}
                  >
                    <Plus className="h-4 w-4" />
                    {existingProgress ? 'In Learning Roadmap' : 'Add to Learning Roadmap'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}

      {missingSkills.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">No missing skills! You&apos;re well-positioned for this role.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
