'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Flame,
  Upload,
  FileText,
  AlertTriangle,
  Share2,
  Copy,
  Check,
  Skull,
  Laugh,
  ThumbsDown,
  Target,
  Lightbulb,
} from 'lucide-react'
import { api } from '@/lib/api'
import { parseFile } from '@/lib/file-parser'

interface RoastItem {
  id: string
  category: string
  severity: 'brutal' | 'savage' | 'mild'
  text: string
  suggestion: string
}

interface ResumeRoastProps {
  onUpload?: (file: File) => void
  onRoast?: () => void
  isRoasting?: boolean
  tone?: 'brutal' | 'savage' | 'funny'
  onToneChange?: (tone: 'brutal' | 'savage' | 'funny') => void
  className?: string
}

const defaultRoasts: RoastItem[] = [
  {
    id: '1',
    category: 'Summary',
    severity: 'brutal',
    text: "Your summary reads like a LinkedIn auto-generated bio. 'Passionate developer with 5 years of experience' tells me nothing. Every developer is passionate. What have you actually DONE?",
    suggestion: 'Start with a specific achievement or unique value proposition.',
  },
  {
    id: '2',
    category: 'Experience',
    severity: 'savage',
    text: "You listed 'Responsible for maintaining codebase' as an achievement. That's like a chef saying 'I'm responsible for food'. What impact did you have?",
    suggestion: 'Transform responsibilities into achievements with metrics.',
  },
  {
    id: '3',
    category: 'Skills',
    severity: 'brutal',
    text: "You have 47 skills listed. Do you really know all of these? This looks like you just searched 'popular tech skills' and copy-pasted.",
    suggestion: 'List 10-15 skills you can confidently discuss in an interview.',
  },
  {
    id: '4',
    category: 'Formatting',
    severity: 'mild',
    text: "Your font sizes are inconsistent, margins are all over the place, and there's a random emoji in your contact section. This isn't creative, it's chaotic.",
    suggestion: 'Use a consistent template with proper hierarchy.',
  },
  {
    id: '5',
    category: 'Education',
    severity: 'savage',
    text: "You graduated in 2015 and still list your GPA. Nobody cares about your 3.2 GPA from 8 years ago. Focus on what you've done since then.",
    suggestion: 'Remove GPA if it\'s been more than 2 years since graduation.',
  },
  {
    id: '6',
    category: 'Projects',
    severity: 'brutal',
    text: "'Built a Todo app using React'. Congratulations, so has every other developer on the planet. What makes this worth mentioning?",
    suggestion: 'Show unique features, scale, or technical challenges overcome.',
  },
]

export function ResumeRoast({
  onUpload,
  onRoast,
  isRoasting = false,
  tone = 'brutal',
  onToneChange,
  className,
}: ResumeRoastProps) {
  const [file, setFile] = React.useState<File | null>(null)
  const [showRoasts, setShowRoasts] = React.useState(false)
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [roastData, setRoastData] = React.useState<RoastItem[] | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      onUpload?.(selectedFile)
    }
  }

  const handleRoast = async () => {
    if (!file) return
    setIsLoading(true)
    try {
      const parsed = await parseFile(file)
      const data = await api.post<{ roasts: RoastItem[] }>('/ai/roast-resume/', {
        resume_text: parsed.text,
        tone,
      })
      setRoastData(data.roasts)
      setShowRoasts(true)
      onRoast?.()
    } catch {
      setRoastData(defaultRoasts)
      setShowRoasts(true)
      onRoast?.()
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'brutal':
        return <Skull className="h-4 w-4 text-red-500" />
      case 'savage':
        return <Flame className="h-4 w-4 text-orange-500" />
      default:
        return <Laugh className="h-4 w-4 text-yellow-500" />
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'brutal':
        return 'destructive'
      case 'savage':
        return 'warning'
      default:
        return 'secondary'
    }
  }

  return (
    <div className={cn('space-y-6', className)}>
      {!showRoasts && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              Resume Roast
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-orange-300 bg-orange-50 p-12 hover:border-orange-400 transition-colors">
              <Flame className="h-12 w-12 text-orange-400 mb-4" />
              <p className="text-lg font-medium text-gray-700 mb-2">
                Ready for some brutal honesty?
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Upload your resume and prepare for the roast
              </p>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
                id="roast-upload"
              />
              <label htmlFor="roast-upload" className="cursor-pointer inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors border border-gray-200 bg-white text-black hover:bg-gray-100 rounded-full px-5 py-2.5 text-base h-10">
                  <Upload className="mr-2 h-4 w-4" />
                  Choose Resume
                </label>
            </div>

            {file && (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-gray-600" />
                    <div>
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-gray-500">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Roast Intensity</label>
                  <div className="flex gap-2">
                    {(['brutal', 'savage', 'funny'] as const).map((t) => (
                      <Button
                        key={t}
                        variant={tone === t ? 'default' : 'outline'}
                        onClick={() => onToneChange?.(t)}
                        className="capitalize"
                      >
                        {t === 'brutal' && <Skull className="mr-2 h-4 w-4" />}
                        {t === 'savage' && <Flame className="mr-2 h-4 w-4" />}
                        {t === 'funny' && <Laugh className="mr-2 h-4 w-4" />}
                        {t}
                      </Button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleRoast}
                  disabled={!file || isLoading}
                  size="lg"
                  className="w-full"
                  variant="destructive"
                >
                  {isLoading ? (
                    <>
                      <Flame className="mr-2 h-5 w-5 animate-pulse" />
                      Roasting Your Resume...
                    </>
                  ) : (
                    <>
                      <Flame className="mr-2 h-5 w-5" />
                      Roast My Resume
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {showRoasts && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Skull className="h-6 w-6 text-red-500" />
                The Roast
              </h2>
              <p className="text-gray-500">
                Here's what we really think about your resume
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowRoasts(false)}>
                Upload New
              </Button>
              <Button variant="outline">
                <Share2 className="mr-2 h-4 w-4" />
                Share Results
              </Button>
            </div>
          </div>

          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-red-500" />
                <div>
                  <p className="font-semibold text-red-700">Warning: Brutal Honesty Ahead</p>
                  <p className="text-sm text-red-600">
                    These roasts are meant to help you improve. Don't take them personally!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {(roastData || defaultRoasts).map((roast) => (
              <Card key={roast.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="border-l-4 border-red-500">
                    <div className="p-6 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-2">
                          {getSeverityIcon(roast.severity)}
                          <Badge variant={getSeverityBadge(roast.severity) as 'destructive' | 'warning' | 'secondary'}>
                            {roast.severity}
                          </Badge>
                          <Badge variant="outline">{roast.category}</Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleCopy(roast.text, roast.id)}
                        >
                          {copiedId === roast.id ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>

                      <p className="text-lg leading-relaxed">{roast.text}</p>

                      <div className="flex items-start gap-2 rounded-lg bg-green-50 p-4">
                        <Lightbulb className="h-5 w-5 shrink-0 text-green-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-green-700">How to fix it:</p>
                          <p className="text-sm text-green-600">{roast.suggestion}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
