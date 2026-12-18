'use client'

import { TemplateGallery } from '@/components/templates/template-gallery'

export default function TemplatesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]">
          Resume Templates
        </h1>
        <p className="mt-1.5 text-muted-foreground">
          Choose from 15+ professional templates to build your perfect resume.
        </p>
      </div>
      <TemplateGallery />
    </div>
  )
}
