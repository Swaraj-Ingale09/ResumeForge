'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Sparkles, Plus, Pencil, Trash2, Check, RotateCw, Copy } from 'lucide-react'
import { useUIStore } from '@/stores/ui-store'
import { api } from '@/lib/api'

interface BulletPoint {
  id: string
  text: string
  isSelected: boolean
}

interface GitHubBulletGeneratorProps {
  selectedRepo?: string
  onAddToResume?: (bullets: string[]) => void
}

export function GitHubBulletGenerator({ selectedRepo = 'resumeforge', onAddToResume }: GitHubBulletGeneratorProps) {
  const [repo, setRepo] = React.useState(selectedRepo)
  const [bullets, setBullets] = React.useState<BulletPoint[]>([])
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [customPrompt, setCustomPrompt] = React.useState('')
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [editText, setEditText] = React.useState('')
  const { addToast } = useUIStore()

  React.useEffect(() => {
    setRepo(selectedRepo)
    setBullets([])
  }, [selectedRepo])

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      const data = await api.post<{ bullets: Array<{ text: string }> }>('/ai/generate-github-bullets/', {
        repo_name: repo,
        repo_description: '',
        language: '',
        custom_prompt: customPrompt,
      })
      const newBullets: BulletPoint[] = (data.bullets || []).map((b, i) => ({
        id: `gen-${Date.now()}-${i}`,
        text: b.text,
        isSelected: false,
      }))
      setBullets((prev) => [...prev, ...newBullets])
      addToast({ title: 'New bullet points generated', variant: 'success' })
    } catch {
      addToast({ title: 'Failed to generate bullets', variant: 'error' })
    } finally {
      setIsGenerating(false)
    }
  }

  const toggleBullet = (id: string) => {
    setBullets((prev) => prev.map((b) => (b.id === id ? { ...b, isSelected: !b.isSelected } : b)))
  }

  const startEditing = (id: string, text: string) => {
    setEditingId(id)
    setEditText(text)
  }

  const saveEdit = (id: string) => {
    setBullets((prev) => prev.map((b) => (b.id === id ? { ...b, text: editText } : b)))
    setEditingId(null)
    setEditText('')
  }

  const deleteBullet = (id: string) => {
    setBullets((prev) => prev.filter((b) => b.id !== id))
  }

  const copyBullet = (text: string) => {
    navigator.clipboard.writeText(text)
    addToast({ title: 'Copied to clipboard', variant: 'success' })
  }

  const addSelectedToResume = () => {
    const selected = bullets.filter((b) => b.isSelected).map((b) => b.text)
    if (selected.length === 0) {
      addToast({ title: 'Select bullets to add', variant: 'warning' })
      return
    }
    onAddToResume?.(selected)
    addToast({ title: `Added ${selected.length} bullet points to resume`, variant: 'success' })
  }

  const selectedCount = bullets.filter((b) => b.isSelected).length

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Bullet Point Generator
          </span>
          {selectedCount > 0 && (
            <Badge variant="default">{selectedCount} selected</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Select value={repo} onValueChange={(v) => { setRepo(v); setBullets([]) }}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Select a repository" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={repo}>{repo}</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleGenerate} disabled={isGenerating} className="gap-2">
            {isGenerating ? (
              <>
                <RotateCw className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate
              </>
            )}
          </Button>
        </div>

        <div className="space-y-1">
          <Textarea
            placeholder="Optional: Add context about what kind of bullets you want (e.g., focus on leadership, quantify achievements)..."
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            rows={2}
          />
        </div>

        <div className="space-y-2">
          {bullets.map((bullet) => (
            <div
              key={bullet.id}
              className={`group flex items-start gap-3 rounded-lg border p-3 transition-colors ${
                bullet.isSelected ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <button
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  bullet.isSelected ? 'border-black bg-black text-white' : 'border-gray-300 hover:border-gray-400'
                }`}
                onClick={() => toggleBullet(bullet.id)}
              >
                {bullet.isSelected && <Check className="h-3 w-3" />}
              </button>

              <div className="flex-1 min-w-0">
                {editingId === bullet.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => saveEdit(bullet.id)}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm">{bullet.text}</p>
                )}
              </div>

              {editingId !== bullet.id && (
                <div className="flex shrink-0 gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    className="rounded p-1 text-gray-400 hover:text-black hover:bg-gray-100"
                    onClick={() => copyBullet(bullet.text)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    className="rounded p-1 text-gray-400 hover:text-black hover:bg-gray-100"
                    onClick={() => startEditing(bullet.id, bullet.text)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    className="rounded p-1 text-gray-400 hover:text-red-600 hover:bg-red-50"
                    onClick={() => deleteBullet(bullet.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {bullets.length > 0 && (
          <div className="flex justify-end gap-2 pt-2 border-t">
            <Button
              variant="outline"
              onClick={() => setBullets((prev) => prev.map((b) => ({ ...b, isSelected: true })))}
            >
              Select All
            </Button>
            <Button onClick={addSelectedToResume} className="gap-2">
              <Plus className="h-4 w-4" />
              Add to Resume
            </Button>
          </div>
        )}

        {bullets.length === 0 && !isGenerating && (
          <div className="text-center py-8">
            <Sparkles className="mx-auto mb-3 h-8 w-8 text-gray-300" />
            <p className="text-sm text-gray-500">
              Click &quot;Generate&quot; to create professional bullet points from your repository.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
