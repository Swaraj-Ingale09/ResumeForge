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

const defaultGenerated: GeneratedBullet[] = [
  {
    id: '1',
    text: 'Architected and deployed a microservices infrastructure serving 1M+ daily requests, reducing response times by 40% and improving system reliability to 99.9% uptime',
    rating: 5,
    starCompliant: true,
  },
  {
    id: '2',
    text: 'Led development of a real-time data pipeline processing 500K events/second using Kafka and Redis, enabling instant analytics for 10K concurrent users',
    rating: 4,
    starCompliant: true,
  },
  {
    id: '3',
    text: 'Built automated CI/CD pipeline that reduced deployment time from 2 hours to 15 minutes, saving 20 engineering hours per week across 3 teams',
    rating: 4,
    starCompliant: true,
  },
  {
    id: '4',
    text: 'Developed a custom React component library adopted by 5 product teams, reducing UI development time by 35% and ensuring brand consistency',
    rating: 3,
    starCompliant: false,
  },
]

export function AchievementGenerator({
  onGenerate,
  isGenerating = false,
  className,
}: AchievementGeneratorProps) {
  const [generatedBullets, setGeneratedBullets] = React.useState<GeneratedBullet[]>(defaultGenerated)
  const [activeTab, setActiveTab] = React.useState('input')
  const [starMode, setStarMode] = React.useState(true)

  const handleGenerate = (input: AchievementInput) => {
    onGenerate?.(input)
    setActiveTab('output')
  }

  const handleRegenerate = () => {
    setGeneratedBullets(defaultGenerated)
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
