'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { AchievementInput } from './achievement-input'
import { AchievementOutput } from './achievement-output'
import { Sparkles, Wand2, RefreshCw } from 'lucide-react'
import { api } from '@/lib/api'

interface GeneratedBullet {
  id: string
  text: string
  rating: number
  starCompliant: boolean
}

interface AchievementGeneratorProps {
  onGenerate?: (input: AchievementInput) => void
  isGenerating?: boolean
  className?: string
}

interface AchievementInput {
  description: string
  technologies: string[]
  impact: string
  projectUrl?: string
}

export function AchievementGenerator({
  onGenerate,
  isGenerating = false,
  className,
}: AchievementGeneratorProps) {
  const [generatedBullets, setGeneratedBullets] = React.useState<GeneratedBullet[]>([])
  const [activeTab, setActiveTab] = React.useState('input')
  const [starMode, setStarMode] = React.useState(true)
  const [isLoading, setIsLoading] = React.useState(false)

  const handleGenerate = async (input: AchievementInput) => {
    setIsLoading(true)
    try {
      const data = await api.post<{ bullets: GeneratedBullet[] }>('/ai/generate-achievement/', {
        description: input.description,
        technologies: input.technologies,
        impact: input.impact,
        project_url: input.projectUrl,
      })
      setGeneratedBullets(data.bullets || [])
      setActiveTab('output')
      onGenerate?.(input)
    } catch {
      setActiveTab('output')
      onGenerate?.(input)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegenerate = () => {
    setGeneratedBullets([])
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start">
          <TabsTrigger value="input">
            <Sparkles className="mr-2 h-4 w-4" />
            Describe Achievement
          </TabsTrigger>
          <TabsTrigger value="output">
            <Wand2 className="mr-2 h-4 w-4" />
            Generated Bullets
          </TabsTrigger>
        </TabsList>

        <TabsContent value="input" className="mt-6">
          <AchievementInput onSubmit={handleGenerate} isLoading={isGenerating} />
        </TabsContent>

        <TabsContent value="output" className="mt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold">Generated Versions</h3>
                <Badge variant="secondary">
                  {generatedBullets.length} versions
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setStarMode(!starMode)}
                >
                  {starMode ? 'STAR Mode On' : 'STAR Mode Off'}
                </Button>
                <Button variant="outline" size="sm" onClick={handleRegenerate}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Regenerate
                </Button>
              </div>
            </div>
            <AchievementOutput
              bullets={generatedBullets}
              starMode={starMode}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
