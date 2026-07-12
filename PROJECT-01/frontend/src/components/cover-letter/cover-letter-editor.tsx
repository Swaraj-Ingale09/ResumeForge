'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Edit3,
  RotateCcw,
  Copy,
  Download,
  Check,
  Sparkles,
} from 'lucide-react'

interface CoverLetterSection {
  id: string
  type: 'opening' | 'body' | 'closing'
  content: string
}

interface CoverLetterEditorProps {
  sections: CoverLetterSection[]
  companyName?: string
  position?: string
  onUpdate?: (id: string, content: string) => void
  onRegenerate?: (id: string) => void
  onRegenerateAll?: () => void
  className?: string
}

const sectionConfig = {
  opening: { label: 'Opening', color: 'bg-block-lilac text-purple-800' },
  body: { label: 'Body', color: 'bg-block-cream text-amber-800' },
  closing: { label: 'Closing', color: 'bg-block-mint text-green-800' },
}

export function CoverLetterEditor({
  sections,
  companyName,
  position,
  onUpdate,
  onRegenerate,
  onRegenerateAll,
  className,
}: CoverLetterEditorProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [editContent, setEditContent] = React.useState('')
  const [copied, setCopied] = React.useState(false)

  const fullLetter = sections.map((s) => s.content).join('\n\n')
  const wordCount = fullLetter.split(/\s+/).filter(Boolean).length

  const handleStartEdit = (section: CoverLetterSection) => {
    setEditingId(section.id)
    setEditContent(section.content)
  }

  const handleSaveEdit = () => {
    if (editingId) {
      onUpdate?.(editingId, editContent)
      setEditingId(null)
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullLetter)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="space-y-1">
          <CardTitle className="text-lg">Cover Letter</CardTitle>
          {companyName && position && (
            <p className="text-sm text-gray-500">
              {position} at {companyName}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {wordCount} words
          </Badge>
          <Button variant="ghost" size="sm" onClick={onRegenerateAll} className="gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" />
            Regenerate All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Letter Preview */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="prose prose-sm max-w-none">
            {sections.map((section) => {
              const config = sectionConfig[section.type]
              const isEditing = editingId === section.id

              return (
                <div key={section.id} className="group relative mb-6 last:mb-0">
                  {/* Section Label */}
                  <div className="mb-2 flex items-center gap-2">
                    <Badge className={cn('text-xs', config.color)}>{config.label}</Badge>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStartEdit(section)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                      {onRegenerate && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRegenerate(section.id)}
                          className="h-6 w-6 p-0"
                        >
                          <Sparkles className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full rounded-lg border border-gray-200 p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                        rows={6}
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={handleSaveEdit} className="gap-1.5">
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed text-gray-700 whitespace-pre-line">
                      {section.content}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleCopy} className="gap-1.5">
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy to Clipboard
              </>
            )}
          </Button>
          <Button variant="outline" className="gap-1.5">
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
