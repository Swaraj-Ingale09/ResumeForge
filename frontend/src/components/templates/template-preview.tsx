'use client'

import * as React from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Crown, Check, ExternalLink } from 'lucide-react'
import type { Template } from './template-card'

interface TemplatePreviewProps {
  template: Template | null
  open: boolean
  onClose: () => void
  onUse: (template: Template) => void
  previewHtml?: string
  cssStyles?: string
  colorScheme?: Record<string, string>
}

export function TemplatePreview({
  template,
  open,
  onClose,
  onUse,
  previewHtml,
  cssStyles,
  colorScheme,
}: TemplatePreviewProps) {
  const iframeRef = React.useRef<HTMLIFrameElement>(null)

  React.useEffect(() => {
    if (!open || !iframeRef.current || !previewHtml) return

    const iframe = iframeRef.current
    const doc = iframe.contentDocument
    if (!doc) return

    const bgColor = colorScheme?.background || '#ffffff'
    const textColor = colorScheme?.text || '#1f2937'

    doc.open()
    doc.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif;
            background: ${bgColor};
            color: ${textColor};
            padding: 16px;
            font-size: 10px;
            line-height: 1.5;
          }
          img { max-width: 100%; height: auto; }
          ${cssStyles || ''}
        </style>
      </head>
      <body>
        ${previewHtml}
      </body>
      </html>
    `)
    doc.close()
  }, [open, previewHtml, cssStyles, colorScheme])

  if (!template) return null

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl gap-0 p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4">
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">{template.name}</DialogTitle>
              <DialogDescription className="mt-1">{template.description}</DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{template.category_display}</Badge>
              {template.is_premium && (
                <Badge variant="warning" className="gap-1">
                  <Crown className="h-3 w-3" />
                  Pro
                </Badge>
              )}
            </div>
          </div>
        </DialogHeader>

        {/* Preview */}
        <div className="mx-6 overflow-hidden rounded-lg border border-border/40 bg-white shadow-inner" style={{ aspectRatio: '8.5/11', maxHeight: '60vh' }}>
          {previewHtml ? (
            <iframe
              ref={iframeRef}
              title={`${template.name} preview`}
              className="h-full w-full border-0"
              sandbox="allow-same-origin"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-muted/20 text-muted-foreground text-sm">
              Preview not available
            </div>
          )}
        </div>

        {/* Color scheme preview */}
        {colorScheme && Object.keys(colorScheme).length > 0 && (
          <div className="px-6 pt-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">Color Scheme</p>
            <div className="flex gap-2">
              {Object.entries(colorScheme).map(([key, value]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <div
                    className="h-4 w-4 rounded-full border border-border/40 shadow-sm"
                    style={{ backgroundColor: value }}
                  />
                  <span className="text-[10px] text-muted-foreground capitalize">{key}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="px-6 pt-3">
          <p className="text-xs text-muted-foreground">
            Used by {template.usage_count.toLocaleString()} professionals
          </p>
        </div>

        <DialogFooter className="px-6 py-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={() => onUse(template)} className="gap-1.5">
            <Check className="h-4 w-4" />
            Use This Template
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
