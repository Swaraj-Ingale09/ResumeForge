'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Sparkles,
  Plus,
  X,
  ExternalLink,
  Lightbulb,
} from 'lucide-react'

interface AchievementInputProps {
  onSubmit?: (input: AchievementInput) => void
  isLoading?: boolean
  className?: string
}

interface AchievementInput {
  description: string
  technologies: string[]
  impact: string
  projectUrl?: string
}

export function AchievementInput({
  onSubmit,
  isLoading = false,
  className,
}: AchievementInputProps) {
  const [description, setDescription] = React.useState('')
  const [technologies, setTechnologies] = React.useState<string[]>(['React', 'Node.js'])
  const [impact, setImpact] = React.useState('')
  const [projectUrl, setProjectUrl] = React.useState('')
  const [techInput, setTechInput] = React.useState('')

  const handleAddTechnology = () => {
    if (techInput.trim() && !technologies.includes(techInput.trim())) {
      setTechnologies([...technologies, techInput.trim()])
      setTechInput('')
    }
  }

  const handleRemoveTechnology = (tech: string) => {
    setTechnologies(technologies.filter((t) => t !== tech))
  }

  const handleSubmit = () => {
    onSubmit?.({ description, technologies, impact, projectUrl })
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Describe Your Achievement
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">What did you do?</label>
            <Textarea
              placeholder="Describe what you built, led, or accomplished. Don't worry about making it sound professional yet - just tell the story..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[120px]"
            />
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Lightbulb className="h-3.5 w-3.5" />
              Be specific about your role and contributions
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Technologies Used</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {technologies.map((tech) => (
                <Badge key={tech} variant="secondary" className="gap-1">
                  {tech}
                  <button
                    onClick={() => handleRemoveTechnology(tech)}
                    className="ml-1 hover:text-red-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add technology..."
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddTechnology()
                  }
                }}
              />
              <Button variant="outline" onClick={handleAddTechnology}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">What was the impact?</label>
            <Textarea
              placeholder="Numbers, metrics, results... e.g., 'reduced load time by 40%', 'served 1M users', 'saved $50K annually'"
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              className="min-h-[80px]"
            />
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Lightbulb className="h-3.5 w-3.5" />
              Quantifiable metrics make bullets more impactful
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Project URL (optional)</label>
            <div className="relative">
              <ExternalLink className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="https://github.com/..."
                value={projectUrl}
                onChange={(e) => setProjectUrl(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!description || isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? (
              <>
                <Sparkles className="mr-2 h-5 w-5 animate-pulse" />
                Generating Professional Bullets...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Generate Professional Bullets
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
