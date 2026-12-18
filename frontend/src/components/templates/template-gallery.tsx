'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'
import { TemplateCard, type Template } from './template-card'
import { TemplatePreview } from './template-preview'
import { TemplateCategories } from './template-categories'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Search, SlidersHorizontal, X } from 'lucide-react'

interface TemplateDetailData extends Template {
  preview_html: string
  css_styles: string
  layout_config: Record<string, unknown>
  color_scheme: Record<string, string>
}

export function TemplateGallery() {
  const router = useRouter()
  const [templates, setTemplates] = React.useState<Template[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [selectedCategory, setSelectedCategory] = React.useState('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [previewTemplate, setPreviewTemplate] = React.useState<TemplateDetailData | null>(null)
  const [previewOpen, setPreviewOpen] = React.useState(false)

  // Fetch templates
  React.useEffect(() => {
    async function load() {
      try {
        const data = await api.get<Template[]>('/templates/')
        setTemplates(data)
      } catch (err) {
        console.error('Failed to load templates:', err)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  // Filtered templates
  const filtered = React.useMemo(() => {
    let result = templates
    if (selectedCategory !== 'all') {
      result = result.filter((t) => t.category === selectedCategory)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      )
    }
    return result
  }, [templates, selectedCategory, searchQuery])

  // Category counts
  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = { all: templates.length }
    templates.forEach((t) => {
      counts[t.category] = (counts[t.category] || 0) + 1
    })
    return counts
  }, [templates])

  const handlePreview = async (template: Template) => {
    try {
      const detail = await api.get<TemplateDetailData>(`/templates/${template.id}/`)
      setPreviewTemplate(detail)
      setPreviewOpen(true)
    } catch {
      setPreviewTemplate({ ...template, preview_html: '', css_styles: '', layout_config: {}, color_scheme: {} })
      setPreviewOpen(true)
    }
  }

  const handleUse = (template: Template) => {
    setPreviewOpen(false)
    router.push(`/resume/builder?template=${template.slug}`)
  }

  return (
    <div className="space-y-6">
      {/* Search and filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="text-sm text-muted-foreground">
          {filtered.length} template{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Category tabs */}
      <TemplateCategories
        selected={selectedCategory}
        onSelect={setSelectedCategory}
        counts={categoryCounts}
      />

      {/* Template grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[8.5/11] w-full rounded-2xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <SlidersHorizontal className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold">No templates found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchQuery
              ? `No templates match "${searchQuery}"`
              : `No templates in the "${selectedCategory}" category`}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setSearchQuery('')
              setSelectedCategory('all')
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((template, i) => (
            <div
              key={template.id}
              className="animate-fade-in"
              style={{ animationDelay: `${Math.min(i * 0.03, 0.3)}s` }}
            >
              <TemplateCard
                template={template}
                onPreview={handlePreview}
                onUse={handleUse}
              />
            </div>
          ))}
        </div>
      )}

      {/* Preview modal */}
      <TemplatePreview
        template={previewTemplate}
        open={previewOpen}
        onClose={() => {
          setPreviewOpen(false)
          setPreviewTemplate(null)
        }}
        onUse={handleUse}
        previewHtml={previewTemplate?.preview_html}
        cssStyles={previewTemplate?.css_styles}
        colorScheme={previewTemplate?.color_scheme}
      />
    </div>
  )
}
