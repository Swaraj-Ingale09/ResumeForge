'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Code, GitCommit, Clock, TrendingUp, Layers, AlertCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

interface RepoAnalysis {
  techStack: { name: string; proficiency: number }[]
  languages: { name: string; percentage: number; color: string }[]
  contributions: { date: string; count: number }[]
  patterns: string[]
  summary: string
}

interface GitHubAnalyzerProps {
  repoName: string
  analysis?: RepoAnalysis
  isAnalyzing?: boolean
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']

const mockAnalysis: RepoAnalysis = {
  techStack: [
    { name: 'React', proficiency: 92 },
    { name: 'TypeScript', proficiency: 88 },
    { name: 'Next.js', proficiency: 85 },
    { name: 'Tailwind CSS', proficiency: 90 },
    { name: 'Supabase', proficiency: 75 },
    { name: 'Node.js', proficiency: 70 },
  ],
  languages: [
    { name: 'TypeScript', percentage: 65, color: '#3b82f6' },
    { name: 'JavaScript', percentage: 15, color: '#f59e0b' },
    { name: 'CSS', percentage: 10, color: '#8b5cf6' },
    { name: 'HTML', percentage: 7, color: '#ef4444' },
    { name: 'Other', percentage: 3, color: '#6b7280' },
  ],
  contributions: Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 86400000).toISOString().split('T')[0],
    count: Math.floor(Math.random() * 15),
  })),
  patterns: [
    'Active contributor with consistent commit history',
    'Strong TypeScript and React expertise demonstrated',
    'Follows modern best practices with clean code patterns',
    'Implements responsive design and accessibility features',
    'Uses CI/CD pipelines for automated testing and deployment',
  ],
  summary: 'This repository demonstrates strong full-stack development skills with a focus on modern React/Next.js patterns. The codebase shows consistent quality with TypeScript throughout, comprehensive testing, and deployment automation.',
}

export function GitHubAnalyzer({ repoName, analysis = mockAnalysis, isAnalyzing = false }: GitHubAnalyzerProps) {
  if (isAnalyzing) {
    return (
      <Card>
        <CardContent className="p-12">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-black border-t-transparent" />
            <h3 className="mb-2 text-lg font-bold">Analyzing {repoName}...</h3>
            <p className="text-sm text-gray-500">
              Examining code structure, tech stack, and contribution patterns
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalCommits = analysis.contributions.reduce((sum, c) => sum + c.count, 0)

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            Analysis: {repoName}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">{analysis.summary}</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <GitCommit className="mx-auto mb-2 h-5 w-5 text-gray-400" />
              <p className="text-2xl font-bold">{totalCommits}</p>
              <p className="text-xs text-gray-500">Commits (30d)</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <Layers className="mx-auto mb-2 h-5 w-5 text-gray-400" />
              <p className="text-2xl font-bold">{analysis.techStack.length}</p>
              <p className="text-xs text-gray-500">Technologies</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <TrendingUp className="mx-auto mb-2 h-5 w-5 text-gray-400" />
              <p className="text-2xl font-bold">{analysis.languages.length}</p>
              <p className="text-xs text-gray-500">Languages</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="techstack">
        <TabsList className="w-full">
          <TabsTrigger value="techstack" className="flex-1">Tech Stack</TabsTrigger>
          <TabsTrigger value="languages" className="flex-1">Languages</TabsTrigger>
          <TabsTrigger value="activity" className="flex-1">Activity</TabsTrigger>
          <TabsTrigger value="insights" className="flex-1">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="techstack">
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                {analysis.techStack.map((tech) => (
                  <div key={tech.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{tech.name}</span>
                      <span className="text-sm text-gray-500">{tech.proficiency}%</span>
                    </div>
                    <Progress value={tech.proficiency} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="languages">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-8">
                <div className="h-48 w-48 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analysis.languages}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="percentage"
                      >
                        {analysis.languages.map((entry, index) => (
                          <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-3">
                  {analysis.languages.map((lang, i) => (
                    <div key={lang.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: COLORS[i % COLORS.length] }}
                        />
                        <span className="text-sm">{lang.name}</span>
                      </div>
                      <span className="text-sm text-gray-500">{lang.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium">Commit Activity (Last 30 Days)</span>
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.contributions}>
                    <XAxis
                      dataKey="date"
                      tickFormatter={(date) => new Date(date).getDate().toString()}
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip
                      labelFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <Bar dataKey="count" fill="#000" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights">
          <Card>
            <CardContent className="p-6">
              <h4 className="mb-4 font-bold">Key Insights</h4>
              <div className="space-y-3">
                {analysis.patterns.map((pattern, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black text-white">
                      <span className="text-xs font-bold">{i + 1}</span>
                    </div>
                    <p className="text-sm text-gray-600">{pattern}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
