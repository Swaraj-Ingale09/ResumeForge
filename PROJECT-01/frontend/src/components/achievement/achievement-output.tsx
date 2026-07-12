'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Copy,
  Check,
  Star,
  Edit3,
  Plus,
  ThumbsUp,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

interface GeneratedBullet {
  id: string
  text: string
  rating: number
  starCompliant: boolean
}

interface AchievementOutputProps {
  bullets: GeneratedBullet[]
  starMode?: boolean
  onCopy?: (text: string, id: string) => void
  onEdit?: (id: string, newText: string) => void
  onAddToResume?: (bullet: GeneratedBullet) => void
  onRate?: (id: string, rating: number) => void
  className?: string
}

export function AchievementOutput({
  bullets,
  starMode = true,
  onCopy,
  onEdit,
  onAddToResume,
  onRate,
  className,
}: AchievementOutputProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [editText, setEditText] = React.useState('')
  const [expandedId, setExpandedId] = React.useState<string | null>(null)

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    onCopy?.(text, id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleEdit = (id: string, text: string) => {
    setEditingId(id)
    setEditText(text)
  }

  const handleSaveEdit = (id: string) => {
    onEdit?.(id, editText)
    setEditingId(null)
  }

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <button
        key={i}
        onClick={() => onRate?.(bullets[0]?.id || '', i + 1)}
        className="hover:scale-110 transition-transform"
      >
        <Star
          className={cn(
            'h-4 w-4',
            i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
          )}
        />
      </button>
    ))
  }

  return (
    <div className={cn('space-y-4', className)}>
      {bullets.map((bullet) => (
        <Card key={bullet.id} className="overflow-hidden transition-all hover:shadow-md">
          <CardContent className="p-0">
            <div className="border-l-4 border-black">
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    {editingId === bullet.id ? (
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full rounded-lg border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                        rows={3}
                      />
                    ) : (
                      <p className="text-sm leading-relaxed">{bullet.text}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      {getRatingStars(bullet.rating)}
                    </div>
                    {starMode && (
                      <Badge variant={bullet.starCompliant ? 'success' : 'secondary'}>
                        {bullet.starCompliant ? 'STAR Compliant' : 'Needs Work'}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {editingId === bullet.id ? (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSaveEdit(bullet.id)}
                        >
                          Save
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleCopy(bullet.text, bullet.id)}
                        >
                          {copiedId === bullet.id ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(bullet.id, bullet.text)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => onAddToResume?.(bullet)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {expandedId === bullet.id && (
                  <div className="pt-3 border-t space-y-2">
                    <p className="text-xs text-gray-500">
                      <span className="font-medium">Action:</span> What you did
                    </p>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium">Result:</span> The measurable outcome
                    </p>
                  </div>
                )}

                <button
                  onClick={() => setExpandedId(expandedId === bullet.id ? null : bullet.id)}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-black"
                >
                  {expandedId === bullet.id ? (
                    <>
                      <ChevronUp className="h-3 w-3" />
                      Hide details
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3 w-3" />
                      Show STAR breakdown
                    </>
                  )}
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
