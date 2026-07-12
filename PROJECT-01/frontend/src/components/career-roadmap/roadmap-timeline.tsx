'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  CheckCircle2,
  Circle,
  BookOpen,
  Video,
  Code,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

interface Milestone {
  id: string
  month: number
  title: string
  skills: string[]
  resources: Resource[]
  completed: boolean
}

interface Resource {
  type: 'course' | 'video' | 'project' | 'book'
  title: string
  url?: string
}

interface RoadmapTimelineProps {
  milestones: Milestone[]
  onToggleComplete?: (milestoneId: string) => void
  className?: string
}

const resourceIcons = {
  course: BookOpen,
  video: Video,
  project: Code,
  book: BookOpen,
}

export function RoadmapTimeline({
  milestones,
  onToggleComplete,
  className,
}: RoadmapTimelineProps) {
  const [expandedId, setExpandedId] = React.useState<string | null>(null)

  const completedCount = milestones.filter((m) => m.completed).length
  const progress = (completedCount / milestones.length) * 100

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-sm text-gray-500">{completedCount}/{milestones.length} milestones</span>
          </div>
          <Progress value={progress} />
        </CardContent>
      </Card>

      <div className="relative">
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200" />

        <div className="space-y-8">
          {milestones.map((milestone, idx) => (
            <div key={milestone.id} className="relative flex gap-6">
              <div className="relative z-10">
                <button
                  onClick={() => onToggleComplete?.(milestone.id)}
                  className={cn(
                    'flex h-16 w-16 items-center justify-center rounded-full border-4 border-white shadow-md transition-all',
                    milestone.completed ? 'bg-green-500' : 'bg-white hover:bg-gray-50'
                  )}
                >
                  {milestone.completed ? (
                    <CheckCircle2 className="h-8 w-8 text-white" />
                  ) : (
                    <span className="text-lg font-bold text-gray-400">{milestone.month}</span>
                  )}
                </button>
              </div>

              <Card className="flex-1 transition-all hover:shadow-md">
                <CardContent className="p-0">
                  <button
                    onClick={() => setExpandedId(expandedId === milestone.id ? null : milestone.id)}
                    className="flex w-full items-center justify-between p-4 text-left"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Month {milestone.month}</Badge>
                        {milestone.completed && (
                          <Badge variant="success">Completed</Badge>
                        )}
                      </div>
                      <h3 className="mt-2 font-semibold text-lg">{milestone.title}</h3>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {milestone.skills.map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    {expandedId === milestone.id ? (
                      <ChevronUp className="h-5 w-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-gray-400" />
                    )}
                  </button>

                  {expandedId === milestone.id && (
                    <div className="border-t p-4 space-y-4">
                      <div>
                        <h4 className="text-sm font-medium mb-2">Skills to Learn</h4>
                        <div className="flex flex-wrap gap-2">
                          {milestone.skills.map((skill) => (
                            <Badge key={skill} variant="outline">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium mb-2">Recommended Resources</h4>
                        <div className="space-y-2">
                          {milestone.resources.map((resource, rIdx) => {
                            const Icon = resourceIcons[resource.type]
                            return (
                              <div
                                key={rIdx}
                                className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                              >
                                <div className="flex items-center gap-3">
                                  <Icon className="h-5 w-5 text-gray-600" />
                                  <div>
                                    <p className="text-sm font-medium">{resource.title}</p>
                                    <p className="text-xs text-gray-500 capitalize">{resource.type}</p>
                                  </div>
                                </div>
                                {resource.url && (
                                  <a href={resource.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors text-black hover:bg-gray-100 rounded-full h-10 px-4 py-2">
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
