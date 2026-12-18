'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check } from 'lucide-react'

interface Template {
  id: string
  name: string
  description: string
  type: 'internship' | 'fresher' | 'experienced' | 'referral'
  layout: 'standard' | 'compact' | 'executive'
}

interface CoverLetterTemplatesProps {
  selectedTemplate: string
  onSelect: (id: string) => void
  className?: string
}

const templates: Template[] = [
  {
    id: 'standard-professional',
    name: 'Professional Standard',
    description: 'Clean, traditional format suitable for most industries',
    type: 'experienced',
    layout: 'standard',
  },
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    description: 'Contemporary design with subtle styling',
    type: 'experienced',
    layout: 'compact',
  },
  {
    id: 'internship-enthusiastic',
    name: 'Internship Enthusiast',
    description: 'Highlights learning attitude and academic achievements',
    type: 'internship',
    layout: 'standard',
  },
  {
    id: 'fresher-highlight',
    name: 'Fresher Spotlight',
    description: 'Focuses on projects, skills, and potential',
    type: 'fresher',
    layout: 'standard',
  },
  {
    id: 'referral-networking',
    name: 'Referral Network',
    description: 'Leverages professional connections effectively',
    type: 'referral',
    layout: 'compact',
  },
  {
    id: 'executive-leadership',
    name: 'Executive Leadership',
    description: 'Authoritative tone for senior positions',
    type: 'experienced',
    layout: 'executive',
  },
]

const typeColors = {
  internship: 'bg-block-mint text-green-800',
  fresher: 'bg-block-lilac text-purple-800',
  experienced: 'bg-block-cream text-amber-800',
  referral: 'bg-block-pink text-red-800',
}

export function CoverLetterTemplates({
  selectedTemplate,
  onSelect,
  className,
}: CoverLetterTemplatesProps) {
  const [filter, setFilter] = React.useState<string | null>(null)

  const filteredTemplates = filter
    ? templates.filter((t) => t.type === filter)
    : templates

  return (
    <div className={cn('space-y-4', className)}>
      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter(null)}
          className={cn(
            'rounded-full px-4 py-2 text-sm font-medium transition-all',
            filter === null
              ? 'bg-black text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          )}
        >
          All Templates
        </button>
        {(['internship', 'fresher', 'experienced', 'referral'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(filter === type ? null : type)}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-medium transition-all capitalize',
              filter === type
                ? 'bg-black text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTemplates.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelect(template.id)}
            className={cn(
              'group relative rounded-xl border-2 p-4 text-left transition-all hover:shadow-md',
              selectedTemplate === template.id
                ? 'border-black bg-gray-50'
                : 'border-gray-200 hover:border-gray-300'
            )}
          >
            {selectedTemplate === template.id && (
              <div className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-black">
                <Check className="h-3.5 w-3.5 text-white" />
              </div>
            )}

            {/* Preview Mockup */}
            <div className="mb-3 h-32 rounded-lg bg-gray-100 p-3">
              <div className="space-y-2">
                <div className="h-2 w-1/3 rounded bg-gray-300" />
                <div className="h-1.5 w-1/2 rounded bg-gray-200" />
                <div className="mt-2 space-y-1">
                  <div className="h-1 w-full rounded bg-gray-200" />
                  <div className="h-1 w-5/6 rounded bg-gray-200" />
                  <div className="h-1 w-4/6 rounded bg-gray-200" />
                </div>
                <div className="mt-2 space-y-1">
                  <div className="h-1 w-full rounded bg-gray-200" />
                  <div className="h-1 w-3/4 rounded bg-gray-200" />
                </div>
              </div>
            </div>

            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-medium text-sm">{template.name}</h4>
                <p className="mt-1 text-xs text-gray-500 line-clamp-2">
                  {template.description}
                </p>
              </div>
              <Badge className={cn('shrink-0 text-xs', typeColors[template.type])}>
                {template.type}
              </Badge>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
