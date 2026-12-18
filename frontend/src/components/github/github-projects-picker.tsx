'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Sparkles, Check, Plus, RotateCw, ExternalLink, Loader2 } from 'lucide-react'
import { GithubIcon } from '@/components/ui/icons'
import { useUIStore } from '@/stores/ui-store'
import { api } from '@/lib/api'

interface SuggestedProject {
  name: string
  description: string
  url: string
  github_url: string
  technologies: string[]
  highlights: string[]
  relevance_score: number
  reason: string
}

interface GitHubProjectsPickerProps {
  resumeId: string
  onAddProjects: (projects: Array<{
    name: string
    description: string
    url: string
    github_url: string
    technologies: string[]
    highlights: string[]
  }>) => void
}

export function GitHubProjectsPicker({ resumeId, onAddProjects }: GitHubProjectsPickerProps) {
  const [projects, setProjects] = React.useState<SuggestedProject[]>([])
  const [selected, setSelected] = React.useState<Set<number>>(new Set())
  const [isLoading, setIsLoading] = React.useState(false)
  const [aiPowered, setAiPowered] = React.useState(false)
  const [hasLoaded, setHasLoaded] = React.useState(false)
  const { addToast } = useUIStore()

  const fetchProjects = async () => {
    setIsLoading(true)
    try {
      const data = await api.post<{ projects: SuggestedProject[]; ai_powered: boolean }>(
        '/github/suggest-projects/',
        { resume_id: resumeId }
      )
      setProjects(data.projects || [])
      setAiPowered(data.ai_powered || false)
      setSelected(new Set((data.projects || []).map((_, i) => i)))
      setHasLoaded(true)
    } catch (err) {
      addToast({
        title: 'Failed to generate projects',
        description: err instanceof Error ? err.message : 'Make sure your GitHub is connected',
        variant: 'error',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const toggleProject = (index: number) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  const selectAll = () => setSelected(new Set(projects.map((_, i) => i)))
  const deselectAll = () => setSelected(new Set())

  const addSelected = () => {
    const selectedProjects = Array.from(selected).map((i) => ({
      name: projects[i].name,
      description: projects[i].description,
      url: projects[i].url || projects[i].github_url,
      github_url: projects[i].github_url,
      technologies: projects[i].technologies,
      highlights: projects[i].highlights,
    }))
    onAddProjects(selectedProjects)
    addToast({ title: `Added ${selectedProjects.length} projects to resume`, variant: 'success' })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <GithubIcon className="h-5 w-5" />
            Import from GitHub
          </span>
          {aiPowered && (
            <Badge variant="default" className="gap-1 bg-gradient-to-r from-purple-500 to-blue-500">
              <Sparkles className="h-3 w-3" /> AI-Powered
            </Badge>
          )}
        </CardTitle>
        <CardDescription>
          AI analyzes your GitHub repos and generates resume-ready project entries
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasLoaded && !isLoading && (
          <div className="flex flex-col items-center py-8 text-center">
            <GithubIcon className="mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground mb-4">
              Click below to let AI analyze your GitHub and suggest the best projects for your resume
            </p>
            <Button onClick={fetchProjects} className="gap-2">
              <Sparkles className="h-4 w-4" />
              Analyze My GitHub
            </Button>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center py-12 text-center">
            <Loader2 className="mb-4 h-10 w-10 animate-spin text-muted-foreground" />
            <p className="font-medium">AI is analyzing your repositories...</p>
            <p className="text-sm text-muted-foreground mt-1">Finding the best projects for your resume</p>
          </div>
        )}

        {hasLoaded && !isLoading && projects.length > 0 && (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {selected.size} of {projects.length} projects selected
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={selectAll}>Select All</Button>
                <Button variant="outline" size="sm" onClick={deselectAll}>Deselect All</Button>
                <Button variant="outline" size="sm" onClick={fetchProjects} className="gap-1">
                  <RotateCw className="h-3.5 w-3.5" /> Regenerate
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              {projects.map((project, index) => (
                <div
                  key={index}
                  className={`rounded-xl border p-4 transition-all cursor-pointer ${
                    selected.has(index)
                      ? 'border-foreground bg-muted/30 shadow-sm'
                      : 'hover:border-border/80'
                  }`}
                  onClick={() => toggleProject(index)}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={selected.has(index)}
                      onCheckedChange={() => toggleProject(index)}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{project.name}</h4>
                        {project.relevance_score >= 80 && (
                          <Badge variant="default" className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            Best Match
                          </Badge>
                        )}
                        {project.github_url && (
                          <a href={project.github_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                          </a>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{project.description}</p>

                      {project.highlights.length > 0 && (
                        <ul className="text-sm space-y-1 mb-2">
                          {project.highlights.map((h, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="h-3.5 w-3.5 mt-0.5 text-emerald-500 shrink-0" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {project.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {project.technologies.map((tech) => (
                            <Badge key={tech} variant="secondary" className="text-xs">{tech}</Badge>
                          ))}
                        </div>
                      )}

                      {project.reason && (
                        <p className="text-xs text-muted-foreground mt-2 italic">Why selected: {project.reason}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-medium text-muted-foreground">
                        {project.relevance_score}% match
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t">
              <Button onClick={addSelected} disabled={selected.size === 0} className="gap-2">
                <Plus className="h-4 w-4" />
                Add {selected.size} Project{selected.size !== 1 ? 's' : ''} to Resume
              </Button>
            </div>
          </>
        )}

        {hasLoaded && !isLoading && projects.length === 0 && (
          <div className="text-center py-8">
            <GithubIcon className="mx-auto mb-3 h-8 w-8 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">No projects found. Connect your GitHub first.</p>
            <Button variant="outline" onClick={fetchProjects} className="mt-3 gap-2">
              <RotateCw className="h-3.5 w-3.5" /> Try Again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
