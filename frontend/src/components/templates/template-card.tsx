'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Eye, Crown, Check } from 'lucide-react'

export interface Template {
  id: string
  name: string
  slug: string
  description: string
  category: string
  category_display: string
  thumbnail_url: string
  is_premium: boolean
  usage_count: number
}

interface TemplateCardProps {
  template: Template
  onPreview: (template: Template) => void
  onUse: (template: Template) => void
  selected?: boolean
  className?: string
}

export function TemplateCard({
  template,
  onPreview,
  onUse,
  selected,
  className,
}: TemplateCardProps) {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl border bg-card/50 transition-all duration-300',
        selected
          ? 'border-primary ring-2 ring-primary/20'
          : 'border-border/40 hover:border-border/80 hover:shadow-lg hover:shadow-black/[0.02] dark:hover:shadow-black/[0.1] hover:-translate-y-0.5',
        className
      )}
    >
      {/* Thumbnail / Preview */}
      <div
        className="relative aspect-[8.5/11] cursor-pointer overflow-hidden bg-gradient-to-br from-muted/30 to-muted/60"
        onClick={() => onPreview(template)}
      >
        {template.thumbnail_url ? (
          <img
            src={template.thumbnail_url}
            alt={template.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4">
            <div className="w-full max-w-[85%] space-y-3 rounded border border-border/30 bg-background/80 p-4 shadow-sm">
              <div className="h-3 w-1/2 rounded bg-muted-foreground/20" />
              <div className="h-2 w-3/4 rounded bg-muted-foreground/10" />
              <div className="h-2 w-full rounded bg-muted-foreground/10" />
              <div className="h-2 w-2/3 rounded bg-muted-foreground/10" />
              <div className="mt-3 h-px w-full bg-border/40" />
              <div className="h-2 w-1/3 rounded bg-muted-foreground/15" />
              <div className="h-2 w-full rounded bg-muted-foreground/10" />
              <div className="h-2 w-4/5 rounded bg-muted-foreground/10" />
            </div>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/40">
          <div className="flex gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <button
              onClick={(e) => {
                e.stopPropagation()
                onPreview(template)
              }}
              className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-black shadow-lg backdrop-blur-sm transition-colors hover:bg-white"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onUse(template)
              }}
              className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-lg backdrop-blur-sm transition-colors hover:bg-primary/90"
            >
              <Check className="h-3.5 w-3.5" />
              Use
            </button>
          </div>
        </div>

        {/* Premium badge */}
        {template.is_premium && (
          <div className="absolute right-2 top-2">
            <Badge variant="warning" className="gap-1 shadow-sm">
              <Crown className="h-3 w-3" />
              Pro
            </Badge>
          </div>
        )}

        {/* Selected indicator */}
        {selected && (
          <div className="absolute left-2 top-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
              <Check className="h-3.5 w-3.5" />
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">{template.name}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{template.description}</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <Badge variant="secondary" className="text-[10px]">
            {template.category_display}
          </Badge>
          <span className="text-[10px] text-muted-foreground">
            {template.usage_count.toLocaleString()} uses
          </span>
        </div>
      </div>
    </div>
  )
}
