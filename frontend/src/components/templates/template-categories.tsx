'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface Category {
  value: string
  label: string
  count?: number
}

const DEFAULT_CATEGORIES: Category[] = [
  { value: 'all', label: 'All Templates' },
  { value: 'professional', label: 'Professional' },
  { value: 'modern', label: 'Modern' },
  { value: 'creative', label: 'Creative' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'executive', label: 'Executive' },
  { value: 'technical', label: 'Technical' },
  { value: 'academic', label: 'Academic' },
]

interface TemplateCategoriesProps {
  categories?: Category[]
  selected: string
  onSelect: (category: string) => void
  counts?: Record<string, number>
  className?: string
}

export function TemplateCategories({
  categories = DEFAULT_CATEGORIES,
  selected,
  onSelect,
  counts,
  className,
}: TemplateCategoriesProps) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {categories.map((cat) => {
        const isActive = selected === cat.value
        const count = counts?.[cat.value]

        return (
          <button
            key={cat.value}
            onClick={() => onSelect(cat.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all',
              isActive
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {cat.label}
            {count !== undefined && count > 0 && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-xs font-semibold',
                  isActive
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
