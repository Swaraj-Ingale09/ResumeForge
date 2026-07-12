'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  GraduationCap,
  Plus,
  Trash2,
  GripVertical,
  School,
  BookOpen,
  Calendar,
} from 'lucide-react'

export function EducationStep() {
  const { currentResume, addEducation, updateEducation, removeEducation } = useResumeStore()
  const [draggedId, setDraggedId] = React.useState<string | null>(null)

  if (!currentResume) return null

  const handleAddEducation = () => {
    addEducation({
      institution: '',
      degree: '',
      field_of_study: '',
      start_date: '',
      highlights: [],
    })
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

    const education = [...currentResume.education]
    const dragIndex = education.findIndex((edu) => edu.id === draggedId)
    const targetIndex = education.findIndex((edu) => edu.id === targetId)

    const [removed] = education.splice(dragIndex, 1)
    education.splice(targetIndex, 0, removed)

    useResumeStore.setState((state) => ({
      currentResume: state.currentResume
        ? { ...state.currentResume, education }
        : null,
    }))

    setDraggedId(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Education
        </h3>
        <Button onClick={handleAddEducation} size="sm" className="gap-2">
          <Plus className="h-4 w-4" /> Add Education
        </Button>
      </div>

      {currentResume.education.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500 mb-4">No education added yet</p>
            <Button onClick={handleAddEducation} className="gap-2">
              <Plus className="h-4 w-4" /> Add Education
            </Button>
          </CardContent>
        </Card>
      )}

      {currentResume.education.map((edu) => (
        <Card
          key={edu.id}
          draggable
          onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, edu.id)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e as unknown as React.DragEvent, edu.id)}
          className="group transition-shadow hover:shadow-md"
        >
          <CardHeader className="flex flex-row items-start gap-3 pb-3">
            <div className="mt-1 cursor-grab text-gray-300 hover:text-gray-500 active:cursor-grabbing">
              <GripVertical className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <span className="text-sm font-medium text-black">
                {edu.degree || edu.institution || 'New Education'}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeEducation(edu.id)}
              className="text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <School className="h-3 w-3" /> Institution
                  </span>
                </label>
                <Input
                  value={edu.institution}
                  onChange={(e) => updateEducation(edu.id, { institution: e.target.value })}
                  placeholder="MIT"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3 w-3" /> Degree
                  </span>
                </label>
                <Input
                  value={edu.degree}
                  onChange={(e) => updateEducation(edu.id, { degree: e.target.value })}
                  placeholder="Bachelor of Science"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Field of Study
              </label>
              <Input
                value={edu.field_of_study}
                onChange={(e) => updateEducation(edu.id, { field_of_study: e.target.value })}
                placeholder="Computer Science"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> Start
                  </span>
                </label>
                <Input
                  type="month"
                  value={edu.start_date}
                  onChange={(e) => updateEducation(edu.id, { start_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  End
                </label>
                <Input
                  type="month"
                  value={edu.end_date || ''}
                  onChange={(e) => updateEducation(edu.id, { end_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  GPA
                </label>
                <Input
                  value={edu.gpa || ''}
                  onChange={(e) => updateEducation(edu.id, { gpa: e.target.value })}
                  placeholder="3.8/4.0"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
