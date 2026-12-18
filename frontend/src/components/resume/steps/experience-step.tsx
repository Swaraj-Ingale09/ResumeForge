'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { useUIStore } from '@/stores/ui-store'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Briefcase,
  Plus,
  Trash2,
  Sparkles,
  GripVertical,
  MapPin,
  Calendar,
  Building2,
} from 'lucide-react'
import { api } from '@/lib/api'
import type { Experience } from '@/types'
import { CopilotTrigger } from '@/components/resume/copilot/copilot-trigger'

export function ExperienceStep() {
  const { currentResume, addExperience, updateExperience, removeExperience } = useResumeStore()
  const { addToast } = useUIStore()
  const [enhancingId, setEnhancingId] = React.useState<string | null>(null)
  const [draggedId, setDraggedId] = React.useState<string | null>(null)

  if (!currentResume) return null

  const handleAddExperience = () => {
    addExperience({
      company: '',
      position: '',
      location: '',
      start_date: '',
      is_current: false,
      description: '',
      highlights: [],
    })
  }

  const handleAddBullet = (expId: string) => {
    const exp = currentResume.experience.find((e) => e.id === expId)
    if (exp) {
      updateExperience(expId, {
        highlights: [...exp.highlights, ''],
      })
    }
  }

  const handleUpdateBullet = (expId: string, bulletIndex: number, value: string) => {
    const exp = currentResume.experience.find((e) => e.id === expId)
    if (exp) {
      const newHighlights = [...exp.highlights]
      newHighlights[bulletIndex] = value
      updateExperience(expId, { highlights: newHighlights })
    }
  }

  const handleRemoveBullet = (expId: string, bulletIndex: number) => {
    const exp = currentResume.experience.find((e) => e.id === expId)
    if (exp) {
      updateExperience(expId, {
        highlights: exp.highlights.filter((_, i) => i !== bulletIndex),
      })
    }
  }

  const handleAIEnhance = async (expId: string) => {
    const exp = currentResume.experience.find((e) => e.id === expId)
    if (!exp) return

    setEnhancingId(expId)
    try {
      const bulletText = exp.highlights.filter(Boolean).join('\n')
      const data = await api.post<{ enhanced_text: string; keywords: string[] }>('/analysis/bullets/generate/', {
        resume: currentResume.id,
        original_text: bulletText || `${exp.position} at ${exp.company}. ${exp.description || ''}`,
        category: 'experience',
      })
      const enhanced = data.enhanced_text.split('\n').filter(Boolean)
      updateExperience(expId, { highlights: enhanced.length > 0 ? enhanced : exp.highlights })
      addToast({ title: 'Bullets enhanced with AI', variant: 'success' })
    } catch {
      addToast({ title: 'Failed to enhance bullets', variant: 'error' })
    } finally {
      setEnhancingId(null)
    }
  }

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault()
    if (!draggedId || draggedId === targetId) return

    const experiences = [...currentResume.experience]
    const dragIndex = experiences.findIndex((exp) => exp.id === draggedId)
    const targetIndex = experiences.findIndex((exp) => exp.id === targetId)

    const [removed] = experiences.splice(dragIndex, 1)
    experiences.splice(targetIndex, 0, removed)

    useResumeStore.setState((state) => ({
      currentResume: state.currentResume
        ? { ...state.currentResume, experience: experiences }
        : null,
    }))

    setDraggedId(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Briefcase className="h-5 w-5" />
          Work Experience
        </h3>
        <Button onClick={handleAddExperience} size="sm" className="gap-2">
          <Plus className="h-4 w-4" /> Add Experience
        </Button>
      </div>

      {currentResume.experience.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Briefcase className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500 mb-4">No experience added yet</p>
            <Button onClick={handleAddExperience} className="gap-2">
              <Plus className="h-4 w-4" /> Add Your First Job
            </Button>
          </CardContent>
        </Card>
      )}

      {currentResume.experience.map((exp, index) => (
        <Card
          key={exp.id}
          draggable
          onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, exp.id)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e as unknown as React.DragEvent, exp.id)}
          className="group transition-shadow hover:shadow-md"
        >
          <CardHeader className="flex flex-row items-start gap-3 pb-3">
            <div className="mt-1 cursor-grab text-gray-300 hover:text-gray-500 active:cursor-grabbing">
              <GripVertical className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className="font-medium text-black">
                  {exp.position || 'Job Title'}
                </span>
                {exp.company && (
                  <>
                    <span>at</span>
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3 w-3" />
                      {exp.company}
                    </span>
                  </>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeExperience(exp.id)}
              className="text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Job Title
                </label>
                <Input
                  value={exp.position}
                  onChange={(e) => updateExperience(exp.id, { position: e.target.value })}
                  placeholder="Software Engineer"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </label>
                <Input
                  value={exp.company}
                  onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                  placeholder="Google"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> Location
                  </span>
                </label>
                <Input
                  value={exp.location}
                  onChange={(e) => updateExperience(exp.id, { location: e.target.value })}
                  placeholder="Mountain View, CA"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Start
                    </span>
                  </label>
                  <Input
                    type="month"
                    value={exp.start_date}
                    onChange={(e) => updateExperience(exp.id, { start_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    End
                  </label>
                  <Input
                    type="month"
                    value={exp.end_date || ''}
                    onChange={(e) => updateExperience(exp.id, { end_date: e.target.value })}
                    disabled={exp.is_current}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id={`current-${exp.id}`}
                checked={exp.is_current}
                onChange={(e) =>
                  updateExperience(exp.id, {
                    is_current: e.target.checked,
                    end_date: e.target.checked ? undefined : exp.end_date,
                  })
                }
                className="h-4 w-4 rounded border-gray-300"
              />
              <label htmlFor={`current-${exp.id}`} className="text-sm text-gray-600">
                I currently work here
              </label>
            </div>

            <div className="space-y-2 group">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Description
              </label>
              <CopilotTrigger
                id={`exp-desc-${exp.id}`}
                value={exp.description}
                onValueChange={(val) => updateExperience(exp.id, { description: val })}
              >
                <Textarea
                  value={exp.description}
                  onChange={(e) => updateExperience(exp.id, { description: e.target.value })}
                  placeholder="Brief description of your role and responsibilities..."
                  rows={3}
                />
              </CopilotTrigger>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Key Achievements
                </label>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAIEnhance(exp.id)}
                    disabled={enhancingId === exp.id}
                    className="gap-1.5 text-xs"
                  >
                    {enhancingId === exp.id ? (
                      <div className="h-3 w-3 animate-spin rounded-full border-2 border-black border-t-transparent" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    AI Enhance
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAddBullet(exp.id)}
                    className="gap-1.5 text-xs"
                  >
                    <Plus className="h-3 w-3" /> Add Bullet
                  </Button>
                </div>
              </div>

              {exp.highlights.length === 0 && (
                <p className="text-sm text-gray-400 italic">
                  No bullet points yet. Add achievements to make your resume stand out.
                </p>
              )}

              {exp.highlights.map((highlight, bulletIndex) => (
                <div key={bulletIndex} className="flex items-start gap-2 group/bullet">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                  <div className="flex-1">
                    <CopilotTrigger
                      id={`bullet-${exp.id}-${bulletIndex}`}
                      value={highlight}
                      onValueChange={(val) => handleUpdateBullet(exp.id, bulletIndex, val)}
                    >
                      <Input
                        value={highlight}
                        onChange={(e) => handleUpdateBullet(exp.id, bulletIndex, e.target.value)}
                        placeholder="Led a team of 5 engineers to deliver..."
                      />
                    </CopilotTrigger>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveBullet(exp.id, bulletIndex)}
                    className="mt-0.5 h-10 w-10 shrink-0 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
