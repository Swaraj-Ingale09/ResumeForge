'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  CheckCircle2, Clock, PlayCircle, Circle, Award, Plus, Loader2
} from 'lucide-react'
import { useSkillGapStore } from '@/stores/skill-gap-store'
import type { SkillProgress, MissingSkill } from '@/lib/skill-gap-api'

interface ProgressTrackerProps {
  missingSkills?: MissingSkill[]
  analysisId?: string
}

const statusConfig = {
  not_started: { icon: Circle, color: 'text-gray-400', bg: 'bg-gray-100', label: 'Not Started' },
  in_progress: { icon: PlayCircle, color: 'text-blue-500', bg: 'bg-blue-100', label: 'In Progress' },
  completed: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-100', label: 'Completed' },
  verified: { icon: Award, color: 'text-purple-500', bg: 'bg-purple-100', label: 'Verified' },
}

export function ProgressTracker({ missingSkills = [], analysisId }: ProgressTrackerProps) {
  const { progress, isLoadingProgress, loadProgress, createProgress, updateProgress } = useSkillGapStore()
  const [initialized, setInitialized] = React.useState(false)

  React.useEffect(() => {
    loadProgress()
    setInitialized(true)
  }, [loadProgress])

  const getProgressForSkill = (skillName: string): SkillProgress | undefined =>
    progress.find((p) => p.skill_name.toLowerCase() === skillName.toLowerCase())

  const addSkillToTrack = async (skill: MissingSkill) => {
    await createProgress({
      skill_name: skill.name,
      category: skill.category,
      target_level: skill.required_level,
      analysis: analysisId,
    })
  }

  const cycleStatus = async (item: SkillProgress) => {
    const order: SkillProgress['status'][] = ['not_started', 'in_progress', 'completed', 'verified']
    const currentIdx = order.indexOf(item.status)
    const nextStatus = order[(currentIdx + 1) % order.length]
    await updateProgress(item.id, {
      status: nextStatus,
      completed_at: nextStatus === 'completed' ? new Date().toISOString() : null,
    })
  }

  const totalSkills = Math.max(missingSkills.length, progress.length)
  const completedCount = progress.filter((p) => p.status === 'completed' || p.status === 'verified').length
  const inProgressCount = progress.filter((p) => p.status === 'in_progress').length
  const progressPercent = totalSkills > 0 ? Math.round((completedCount / totalSkills) * 100) : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-green-500" />
          Learning Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Progress */}
        <div className="rounded-lg border bg-gradient-to-r from-green-50 to-blue-50 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-lg font-bold">{progressPercent}%</span>
          </div>
          <Progress value={progressPercent} className="h-3" />
          <div className="mt-2 flex gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              {completedCount} completed
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              {inProgressCount} in progress
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-gray-300" />
              {totalSkills - completedCount - inProgressCount} remaining
            </span>
          </div>
        </div>

        {/* Skill Progress List */}
        {isLoadingProgress ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="space-y-2">
            {missingSkills.map((skill) => {
              const existing = getProgressForSkill(skill.name)
              const config = statusConfig[existing?.status || 'not_started']
              const StatusIcon = config.icon

              return (
                <div
                  key={skill.name}
                  className="flex items-center gap-3 rounded-lg border p-3 hover:bg-gray-50 transition-colors"
                >
                  <button
                    onClick={() => existing ? cycleStatus(existing) : addSkillToTrack(skill)}
                    className="shrink-0"
                  >
                    <StatusIcon className={`h-5 w-5 ${config.color}`} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{skill.name}</span>
                      <Badge variant="outline" className="text-[10px]">{skill.category}</Badge>
                    </div>
                    {existing && (
                      <div className="mt-1 flex items-center gap-2 text-[10px] text-gray-500">
                        <span>{existing.current_level || 'No level'} → {existing.target_level || skill.required_level}</span>
                        {existing.hours_invested > 0 && (
                          <span className="flex items-center gap-0.5">
                            <Clock className="h-2.5 w-2.5" />
                            {existing.hours_invested}h invested
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <Badge className={`${config.bg} ${config.color} text-[10px]`}>
                    {config.label}
                  </Badge>
                  {!existing && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => addSkillToTrack(skill)}
                      className="shrink-0"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              )
            })}

            {missingSkills.length === 0 && progress.length === 0 && (
              <div className="py-8 text-center text-sm text-gray-500">
                Run an analysis to start tracking your learning progress.
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
