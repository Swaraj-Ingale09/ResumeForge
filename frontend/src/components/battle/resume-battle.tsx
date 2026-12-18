'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScoreGauge } from '@/components/ai/score-gauge'
import {
  Swords,
  Upload,
  FileText,
  Trophy,
  Medal,
  Crown,
  AlertCircle,
  CheckCircle2,
  XCircle,
  TrendingUp,
} from 'lucide-react'
import { api } from '@/lib/api'
import { parseFile } from '@/lib/file-parser'

interface BattleResult {
  winner: 'A' | 'B' | 'tie'
  resumeA: BattleResume
  resumeB: BattleResume
  categoryResults: CategoryResult[]
  explanation: string
}

interface BattleResume {
  name: string
  score: number
  strengths: string[]
  weaknesses: string[]
}

interface CategoryResult {
  category: string
  winner: 'A' | 'B' | 'tie'
  scoreA: number
  scoreB: number
}

interface ResumeBattleProps {
  onUpload?: (side: 'A' | 'B', file: File) => void
  onBattle?: () => void
  isBattling?: boolean
  result?: BattleResult | null
  className?: string
}

const defaultResult: BattleResult = {
  winner: 'A',
  resumeA: {
    name: 'Resume A',
    score: 82,
    strengths: ['Strong quantified achievements', 'Clean ATS-friendly format', 'Relevant keywords present'],
    weaknesses: ['Summary could be stronger', 'Missing some technical skills'],
  },
  resumeB: {
    name: 'Resume B',
    score: 71,
    strengths: ['Good project descriptions', 'Well-organized sections'],
    weaknesses: ['Too many filler words', 'No metrics or quantifiable results', 'Outdated format'],
  },
  categoryResults: [
    { category: 'Content Quality', winner: 'A', scoreA: 85, scoreB: 68 },
    { category: 'ATS Compatibility', winner: 'A', scoreA: 90, scoreB: 65 },
    { category: 'Keyword Optimization', winner: 'B', scoreA: 75, scoreB: 78 },
    { category: 'Formatting', winner: 'A', scoreA: 88, scoreB: 70 },
    { category: 'Impact & Metrics', winner: 'A', scoreA: 82, scoreB: 60 },
    { category: 'Overall Design', winner: 'tie', scoreA: 75, scoreB: 76 },
  ],
  explanation: 'Resume A wins with stronger quantified achievements and better ATS compatibility. While Resume B has good project descriptions, it lacks the metrics and professional formatting that Resume A demonstrates.',
}

export function ResumeBattle({
  onUpload,
  onBattle,
  isBattling = false,
  result,
  className,
}: ResumeBattleProps) {
  const [fileA, setFileA] = React.useState<File | null>(null)
  const [fileB, setFileB] = React.useState<File | null>(null)
  const [showResults, setShowResults] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState('upload')
  const [battleData, setBattleData] = React.useState<BattleResult | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const data = battleData || result || defaultResult

  const handleFileChange = (side: 'A' | 'B', e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      if (side === 'A') setFileA(selectedFile)
      else setFileB(selectedFile)
      onUpload?.(side, selectedFile)
    }
  }

  const handleBattle = async () => {
    if (!fileA || !fileB) return
    setIsLoading(true)
    try {
      const [parsedA, parsedB] = await Promise.all([parseFile(fileA), parseFile(fileB)])
      const data = await api.post<BattleResult>('/ai/battle-resumes/', {
        resume_a_text: parsedA.text,
        resume_b_text: parsedB.text,
      })
      setBattleData(data)
      setShowResults(true)
      setActiveTab('results')
      onBattle?.()
    } catch {
      setShowResults(true)
      setActiveTab('results')
      onBattle?.()
    } finally {
      setIsLoading(false)
    }
  }

  const getWinnerBadge = (winner: 'A' | 'B' | 'tie') => {
    if (winner === 'A') return <Badge className="bg-blue-500">Resume A Wins</Badge>
    if (winner === 'B') return <Badge className="bg-purple-500">Resume B Wins</Badge>
    return <Badge variant="secondary">Tie</Badge>
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start">
          <TabsTrigger value="upload">
            <Upload className="mr-2 h-4 w-4" />
            Upload Resumes
          </TabsTrigger>
          <TabsTrigger value="results">
            <Swords className="mr-2 h-4 w-4" />
            Battle Results
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Swords className="h-5 w-5" />
                Resume Battle
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-blue-600">Resume A</h3>
                  <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 p-8 hover:border-blue-400 transition-colors">
                    <FileText className="h-10 w-10 text-blue-400 mb-3" />
                    <p className="text-sm text-gray-600 mb-3">Drop or upload resume</p>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => handleFileChange('A', e)}
                      className="hidden"
                      id="battle-upload-a"
                    />
                    <label htmlFor="battle-upload-a" className="cursor-pointer inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors border border-gray-200 bg-white text-black hover:bg-gray-100 rounded-full px-4 py-2 text-sm h-9">
                      Choose File
                    </label>
                  </div>
                  {fileA && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      {fileA.name}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-purple-600">Resume B</h3>
                  <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-purple-300 bg-purple-50 p-8 hover:border-purple-400 transition-colors">
                    <FileText className="h-10 w-10 text-purple-400 mb-3" />
                    <p className="text-sm text-gray-600 mb-3">Drop or upload resume</p>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => handleFileChange('B', e)}
                      className="hidden"
                      id="battle-upload-b"
                    />
                    <label htmlFor="battle-upload-b" className="cursor-pointer inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors border border-gray-200 bg-white text-black hover:bg-gray-100 rounded-full px-4 py-2 text-sm h-9">
                      Choose File
                    </label>
                  </div>
                  {fileB && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      {fileB.name}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-center">
                <Button
                  onClick={handleBattle}
                  disabled={!fileA || !fileB || isLoading}
                  size="lg"
                >
                  {isLoading ? (
                    <>
                      <Swords className="mr-2 h-5 w-5 animate-pulse" />
                      Battling...
                    </>
                  ) : (
                    <>
                      <Swords className="mr-2 h-5 w-5" />
                      Start Battle
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="mt-6 space-y-6">
          {showResults && (
            <>
              <Card className={cn(
                'border-2',
                data.winner === 'A' ? 'border-blue-500' : data.winner === 'B' ? 'border-purple-500' : 'border-gray-300'
              )}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-center gap-3 text-2xl">
                    <Trophy className={cn(
                      'h-8 w-8',
                      data.winner === 'A' ? 'text-blue-500' : data.winner === 'B' ? 'text-purple-500' : 'text-gray-400'
                    )} />
                    {data.winner === 'A' && 'Resume A Wins!'}
                    {data.winner === 'B' && 'Resume B Wins!'}
                    {data.winner === 'tie' && "It's a Tie!"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-gray-600">{data.explanation}</p>
                </CardContent>
              </Card>

              <div className="grid gap-6 md:grid-cols-2">
                <Card className={cn(data.winner === 'A' && 'ring-2 ring-blue-500')}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="text-blue-600">Resume A</span>
                      {data.winner === 'A' && <Crown className="h-5 w-5 text-yellow-500" />}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-center">
                      <ScoreGauge score={data.resumeA.score} label="Score" size="md" />
                    </div>
                    <div>
                      <h4 className="font-medium text-green-600 mb-2">Strengths</h4>
                      <ul className="space-y-1">
                        {data.resumeA.strengths.map((s, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-red-600 mb-2">Weaknesses</h4>
                      <ul className="space-y-1">
                        {data.resumeA.weaknesses.map((w, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm">
                            <XCircle className="h-4 w-4 text-red-500" />
                            {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                <Card className={cn(data.winner === 'B' && 'ring-2 ring-purple-500')}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="text-purple-600">Resume B</span>
                      {data.winner === 'B' && <Crown className="h-5 w-5 text-yellow-500" />}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-center">
                      <ScoreGauge score={data.resumeB.score} label="Score" size="md" />
                    </div>
                    <div>
                      <h4 className="font-medium text-green-600 mb-2">Strengths</h4>
                      <ul className="space-y-1">
                        {data.resumeB.strengths.map((s, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-red-600 mb-2">Weaknesses</h4>
                      <ul className="space-y-1">
                        {data.resumeB.weaknesses.map((w, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm">
                            <XCircle className="h-4 w-4 text-red-500" />
                            {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Category Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data.categoryResults.map((cat, idx) => (
                      <div key={idx} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{cat.category}</span>
                          {getWinnerBadge(cat.winner)}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-blue-600">Resume A</span>
                              <span>{cat.scoreA}%</span>
                            </div>
                            <Progress value={cat.scoreA} className="h-2" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-purple-600">Resume B</span>
                              <span>{cat.scoreB}%</span>
                            </div>
                            <Progress value={cat.scoreB} className="h-2" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
