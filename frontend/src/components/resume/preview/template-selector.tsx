'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

const TEMPLATES = [
  { id: 'modern', name: 'Modern', description: 'Clean contemporary design', category: 'Modern', color: '#000000' },
  { id: 'classic', name: 'Classic', description: 'Traditional professional layout', category: 'Classic', color: '#1a365d' },
  { id: 'minimal', name: 'Minimal', description: 'Simple, elegant formatting', category: 'Minimal', color: '#374151' },
  { id: 'creative', name: 'Creative', description: 'Bold sidebar layout', category: 'Creative', color: '#7c3aed' },
  { id: 'executive', name: 'Executive', description: 'Sophisticated senior layout', category: 'Executive', color: '#0f172a' },
  { id: 'professional', name: 'Professional', description: 'Corporate standard design', category: 'Classic', color: '#1e293b' },
  { id: 'it', name: 'IT Specialist', description: 'Tech-focused layout', category: 'Modern', color: '#0ea5e9' },
  { id: 'functional', name: 'Functional', description: 'Skills-first format', category: 'Modern', color: '#8b5cf6' },
  { id: 'college', name: 'College', description: 'Entry-level friendly', category: 'Minimal', color: '#10b981' },
  { id: 'skill-based', name: 'Skill-Based', description: 'Competency showcase', category: 'Modern', color: '#f59e0b' },
  { id: 'hybrid', name: 'Hybrid', description: 'Best of all worlds', category: 'Modern', color: '#6366f1' },
  { id: 'simple', name: 'Simple', description: 'Ultra-clean minimal', category: 'Minimal', color: '#64748b' },
  { id: 'tech', name: 'Tech', description: 'Developer portfolio style', category: 'Modern', color: '#14b8a6' },
  { id: 'chronological', name: 'Chronological', description: 'Timeline-based layout', category: 'Classic', color: '#0369a1' },
  { id: 'combined', name: 'Combined', description: 'Skills + experience split', category: 'Modern', color: '#7c2d12' },
  { id: 'designer', name: 'Designer', description: 'Visual portfolio layout', category: 'Creative', color: '#be185d' },
]

const CATEGORIES = ['All', 'Modern', 'Classic', 'Minimal', 'Creative', 'Executive']

interface TemplateSelectorProps {
  onSelect?: () => void
}

export function TemplateSelector({ onSelect }: TemplateSelectorProps) {
  const { currentResume, setCurrentResume } = useResumeStore()
  const [activeCategory, setActiveCategory] = React.useState('All')

  if (!currentResume) return null

  const filteredTemplates =
    activeCategory === 'All'
      ? TEMPLATES
      : TEMPLATES.filter((t) => t.category === activeCategory)

  const handleSelectTemplate = (templateId: string) => {
    setCurrentResume({ ...currentResume, template: templateId })
    onSelect?.()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <Badge
            key={category}
            variant={activeCategory === category ? 'default' : 'secondary'}
            className="cursor-pointer transition-colors"
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </Badge>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {filteredTemplates.map((template) => (
          <button
            key={template.id}
            onClick={() => handleSelectTemplate(template.id)}
            className={cn(
              'group relative overflow-hidden rounded-xl border-2 p-1 text-left transition-all',
              currentResume.template === template.id
                ? 'border-black shadow-md'
                : 'border-gray-200 hover:border-gray-400'
            )}
          >
            {currentResume.template === template.id && (
              <div className="absolute right-2 top-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-black text-white">
                <Check className="h-3 w-3" />
              </div>
            )}

            <div
              className="aspect-[210/297] rounded-lg p-3"
              style={{ backgroundColor: '#f9fafb' }}
            >
              <div className="h-full w-full rounded border border-border bg-card p-2 shadow-sm">
                <div
                  className="mb-1 h-1.5 w-1/2 rounded"
                  style={{ backgroundColor: template.color }}
                />
                <div className="mb-2 h-0.5 w-1/3 rounded bg-gray-200" />
                <div className="mb-1 h-0.5 w-full rounded bg-gray-100" />
                <div className="mb-1 h-0.5 w-4/5 rounded bg-gray-100" />
                <div className="mb-2 h-0.5 w-3/4 rounded bg-gray-100" />
                <div
                  className="mb-1 h-1 w-1/4 rounded"
                  style={{ backgroundColor: template.color, opacity: 0.3 }}
                />
                <div className="mb-1 h-0.5 w-full rounded bg-gray-100" />
                <div className="mb-1 h-0.5 w-5/6 rounded bg-gray-100" />
                <div className="mb-2 h-0.5 w-2/3 rounded bg-gray-100" />
                <div
                  className="mb-1 h-1 w-1/4 rounded"
                  style={{ backgroundColor: template.color, opacity: 0.3 }}
                />
                <div className="h-0.5 w-3/4 rounded bg-gray-100" />
              </div>
            </div>

            <div className="p-2">
              <p className="text-sm font-medium text-black">{template.name}</p>
              <p className="text-xs text-gray-500">{template.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
