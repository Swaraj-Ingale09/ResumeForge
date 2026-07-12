'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { RoadmapTimeline } from './roadmap-timeline'
import { Sparkles, ArrowRight, Target, Rocket, Calendar } from 'lucide-react'

interface RoadmapData {
  currentRole: string
  targetRole: string
  timeline: number
  milestones: Milestone[]
}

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

interface RoadmapGeneratorProps {
  onGenerate?: (current: string, target: string) => void
  isGenerating?: boolean
  roadmap?: RoadmapData | null
  className?: string
}

const defaultRoadmap: RoadmapData = {
  currentRole: 'Junior Developer',
  targetRole: 'Senior Software Engineer',
  timeline: 12,
  milestones: [
    {
      id: '1',
      month: 1,
      title: 'Foundation Building',
      skills: ['TypeScript', 'Testing Basics', 'Git Advanced'],
      resources: [
        { type: 'course', title: 'TypeScript Deep Dive', url: '#' },
        { type: 'video', title: 'Testing JavaScript Applications' },
      ],
      completed: true,
    },
    {
      id: '2',
      month: 3,
      title: 'Backend Proficiency',
      skills: ['Node.js', 'PostgreSQL', 'REST API Design'],
      resources: [
        { type: 'course', title: 'Node.js Masterclass' },
        { type: 'project', title: 'Build a REST API from scratch' },
      ],
      completed: true,
    },
    {
      id: '3',
      month: 6,
      title: 'System Design Basics',
      skills: ['Microservices', 'Caching', 'Message Queues'],
      resources: [
        { type: 'book', title: 'Designing Data-Intensive Applications' },
        { type: 'video', title: 'System Design Interview Series' },
      ],
      completed: false,
    },
    {
      id: '4',
      month: 9,
      title: 'Leadership Skills',
      skills: ['Code Review', 'Mentoring', 'Technical Writing'],
      resources: [
        { type: 'course', title: 'Tech Lead Mastery' },
        { type: 'project', title: 'Lead an open source project' },
      ],
      completed: false,
    },
    {
      id: '5',
      month: 12,
      title: 'Senior Engineer Ready',
      skills: ['Architecture', 'DevOps', 'Team Management'],
      resources: [
        { type: 'course', title: 'AWS Solutions Architect' },
        { type: 'project', title: 'Design and deploy a production system' },
      ],
      completed: false,
    },
  ],
}

export function RoadmapGenerator({
  onGenerate,
  isGenerating = false,
  roadmap,
  className,
}: RoadmapGeneratorProps) {
  const [currentRole, setCurrentRole] = React.useState('')
  const [targetRole, setTargetRole] = React.useState('')
  const [showTimeline, setShowTimeline] = React.useState(false)
  const data = roadmap || defaultRoadmap

  const handleGenerate = () => {
    if (currentRole && targetRole) {
      onGenerate?.(currentRole, targetRole)
      setShowTimeline(true)
    }
  }

  const completedCount = data.milestones.filter((m) => m.completed).length

  return (
    <div className={cn('space-y-6', className)}>
      {!showTimeline && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Rocket className="h-5 w-5" />
              Career Roadmap Generator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Current Role
                </label>
                <Input
                  placeholder="e.g., Junior Developer"
                  value={currentRole}
                  onChange={(e) => setCurrentRole(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Rocket className="h-4 w-4" />
                  Target Role
                </label>
                <Input
                  placeholder="e.g., Senior Software Engineer"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">
                Estimated timeline: <span className="font-semibold">12 months</span>
              </span>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={!currentRole || !targetRole || isGenerating}
              size="lg"
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <Sparkles className="mr-2 h-5 w-5 animate-pulse" />
                  Generating Your Roadmap...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Generate Roadmap
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {showTimeline && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">
                {data.currentRole} → {data.targetRole}
              </h2>
              <p className="text-gray-500">
                {data.timeline} month roadmap • {completedCount}/{data.milestones.length} milestones completed
              </p>
            </div>
            <Button variant="outline" onClick={() => setShowTimeline(false)}>
              Edit Goals
            </Button>
          </div>

          <RoadmapTimeline milestones={data.milestones} />
        </div>
      )}
    </div>
  )
}
