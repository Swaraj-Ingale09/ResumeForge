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
  FolderOpen,
  Plus,
  Trash2,
  Sparkles,
  GripVertical,
  Link,
  X,
} from 'lucide-react'
import { GithubIcon } from '@/components/ui/icons'
import { api } from '@/lib/api'
import { GitHubProjectsPicker } from '@/components/github/github-projects-picker'

export function ProjectsStep() {
  const { currentResume, addProject, updateProject, removeProject } = useResumeStore()
  const { addToast } = useUIStore()
  const [enhancingId, setEnhancingId] = React.useState<string | null>(null)
  const [techInput, setTechInput] = React.useState('')
  const [activeTechId, setActiveTechId] = React.useState<string | null>(null)
  const [draggedId, setDraggedId] = React.useState<string | null>(null)
  const [showGithubPicker, setShowGithubPicker] = React.useState(false)

  if (!currentResume) return null

  const handleAddProject = () => {
    addProject({
      name: '',
      description: '',
      technologies: [],
      highlights: [],
    })
  }

  const handleAddTech = (projectId: string) => {
    if (!techInput.trim()) return
    const project = currentResume.projects.find((p) => p.id === projectId)
    if (project && !project.technologies.includes(techInput.trim())) {
      updateProject(projectId, {
        technologies: [...project.technologies, techInput.trim()],
      })
      setTechInput('')
    }
  }

  const handleRemoveTech = (projectId: string, tech: string) => {
    const project = currentResume.projects.find((p) => p.id === projectId)
    if (project) {
      updateProject(projectId, {
        technologies: project.technologies.filter((t) => t !== tech),
      })
    }
  }

  const handleAddBullet = (projectId: string) => {
    const project = currentResume.projects.find((p) => p.id === projectId)
    if (project) {
      updateProject(projectId, {
        highlights: [...project.highlights, ''],
      })
    }
  }

  const handleUpdateBullet = (projectId: string, bulletIndex: number, value: string) => {
    const project = currentResume.projects.find((p) => p.id === projectId)
    if (project) {
      const newHighlights = [...project.highlights]
      newHighlights[bulletIndex] = value
      updateProject(projectId, { highlights: newHighlights })
    }
  }

  const handleRemoveBullet = (projectId: string, bulletIndex: number) => {
    const project = currentResume.projects.find((p) => p.id === projectId)
    if (project) {
      updateProject(projectId, {
        highlights: project.highlights.filter((_, i) => i !== bulletIndex),
      })
    }
  }

  const handleAIEnhance = async (projectId: string) => {
    const project = currentResume.projects.find((p) => p.id === projectId)
    if (!project) return

    setEnhancingId(projectId)
    try {
      const bulletText = project.highlights.filter(Boolean).join('\n')
      const data = await api.post<{ enhanced_text: string; keywords: string[] }>('/analysis/bullets/generate/', {
        resume: currentResume.id,
        original_text: bulletText || `${project.name}: ${project.description || ''}. Technologies: ${project.technologies.join(', ')}`,
        category: 'projects',
      })
      const enhanced = data.enhanced_text.split('\n').filter(Boolean)
      updateProject(projectId, { highlights: enhanced.length > 0 ? enhanced : project.highlights })
      addToast({ title: 'Project highlights enhanced', variant: 'success' })
    } catch {
      addToast({ title: 'Failed to enhance project', variant: 'error' })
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

    const projects = [...currentResume.projects]
    const dragIndex = projects.findIndex((p) => p.id === draggedId)
    const targetIndex = projects.findIndex((p) => p.id === targetId)

    const [removed] = projects.splice(dragIndex, 1)
    projects.splice(targetIndex, 0, removed)

    useResumeStore.setState((state) => ({
      currentResume: state.currentResume
        ? { ...state.currentResume, projects }
        : null,
    }))

    setDraggedId(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <FolderOpen className="h-5 w-5" />
          Projects
        </h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => setShowGithubPicker(!showGithubPicker)}
          >
            <GithubIcon className="h-4 w-4" />
            {showGithubPicker ? 'Close GitHub' : 'Import from GitHub'}
          </Button>
          <Button onClick={handleAddProject} size="sm" className="gap-2">
            <Plus className="h-4 w-4" /> Add Project
          </Button>
        </div>
      </div>

      {showGithubPicker && (
        <GitHubProjectsPicker
          resumeId={currentResume.id}
          onAddProjects={(newProjects) => {
            newProjects.forEach((p) => addProject(p))
            setShowGithubPicker(false)
          }}
        />
      )}

      {currentResume.projects.length === 0 && !showGithubPicker && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderOpen className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500 mb-4">No projects added yet</p>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2" onClick={() => setShowGithubPicker(true)}>
                <GithubIcon className="h-4 w-4" /> Import from GitHub
              </Button>
              <Button onClick={handleAddProject} className="gap-2">
                <Plus className="h-4 w-4" /> Add Project
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {currentResume.projects.map((project) => (
        <Card
          key={project.id}
          draggable
          onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, project.id)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e as unknown as React.DragEvent, project.id)}
          className="group transition-shadow hover:shadow-md"
        >
          <CardHeader className="flex flex-row items-start gap-3 pb-3">
            <div className="mt-1 cursor-grab text-gray-300 hover:text-gray-500 active:cursor-grabbing">
              <GripVertical className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <span className="text-sm font-medium text-black">
                {project.name || 'New Project'}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeProject(project.id)}
              className="text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project Name
                </label>
                <Input
                  value={project.name}
                  onChange={(e) => updateProject(project.id, { name: e.target.value })}
                  placeholder="E-commerce Platform"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Link className="h-3 w-3" /> Live URL
                  </span>
                </label>
                <Input
                  type="url"
                  value={project.url || ''}
                  onChange={(e) => updateProject(project.id, { url: e.target.value })}
                  placeholder="https://project.vercel.app"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <GithubIcon className="h-3 w-3" /> GitHub URL
                </span>
              </label>
              <Input
                type="url"
                value={project.github_url || ''}
                onChange={(e) => updateProject(project.id, { github_url: e.target.value })}
                placeholder="https://github.com/user/repo"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Description
              </label>
              <Textarea
                value={project.description}
                onChange={(e) => updateProject(project.id, { description: e.target.value })}
                placeholder="Brief description of the project..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tech Stack
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {project.technologies.map((tech) => (
                  <Badge key={tech} variant="secondary" className="gap-1">
                    {tech}
                    <button
                      onClick={() => handleRemoveTech(project.id, tech)}
                      className="ml-0.5 rounded-full p-0.5 hover:bg-gray-200"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={activeTechId === project.id ? techInput : ''}
                  onChange={(e) => {
                    setTechInput(e.target.value)
                    setActiveTechId(project.id)
                  }}
                  onFocus={() => setActiveTechId(project.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddTech(project.id)
                    }
                  }}
                  placeholder="Add technology (e.g., React, Node.js)"
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddTech(project.id)}
                  disabled={!techInput.trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Highlights
                </label>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAIEnhance(project.id)}
                    disabled={enhancingId === project.id}
                    className="gap-1.5 text-xs"
                  >
                    {enhancingId === project.id ? (
                      <div className="h-3 w-3 animate-spin rounded-full border-2 border-black border-t-transparent" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    AI Enhance
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAddBullet(project.id)}
                    className="gap-1.5 text-xs"
                  >
                    <Plus className="h-3 w-3" /> Add Bullet
                  </Button>
                </div>
              </div>

              {project.highlights.map((highlight, bulletIndex) => (
                <div key={bulletIndex} className="flex items-start gap-2">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                  <Input
                    value={highlight}
                    onChange={(e) =>
                      handleUpdateBullet(project.id, bulletIndex, e.target.value)
                    }
                    placeholder="Built a real-time collaboration feature..."
                    className="flex-1"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveBullet(project.id, bulletIndex)}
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
