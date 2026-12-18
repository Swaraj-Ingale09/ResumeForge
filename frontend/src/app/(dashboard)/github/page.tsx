'use client'

import * as React from 'react'
import { Suspense } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { GitHubConnect } from '@/components/github/github-connect'
import { GitHubRepos } from '@/components/github/github-repos'
import { GitHubAnalyzer } from '@/components/github/github-analyzer'
import { GitHubBulletGenerator } from '@/components/github/github-bullet-generator'
import { api } from '@/lib/api'

interface Repo {
  id: string
  name: string
  description?: string
  language?: string
}

function GitHubPageContent() {
  const [isConnected, setIsConnected] = React.useState(false)
  const [selectedRepos, setSelectedRepos] = React.useState<string[]>([])
  const [analyzingRepo, setAnalyzingRepo] = React.useState<string | null>(null)
  const [repos, setRepos] = React.useState<Repo[]>([])

  React.useEffect(() => {
    if (!isConnected) return
    async function loadRepos() {
      try {
        const data = await api.get<{ results: Repo[] }>('/github/profile/repositories/')
        setRepos(data.results || [])
      } catch {
        setRepos([])
      }
    }
    loadRepos()
  }, [isConnected])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">GitHub Intelligence</h1>
        <p className="mt-1 text-muted-foreground">
          Connect your GitHub to analyze repos, extract insights, and generate resume content.
        </p>
      </div>

      <GitHubConnect
        onConnect={() => setIsConnected(true)}
        onDisconnect={() => setIsConnected(false)}
      />

      {isConnected && (
        <Tabs defaultValue="repos">
          <TabsList>
            <TabsTrigger value="repos">Repositories</TabsTrigger>
            <TabsTrigger value="analyze">Analyze</TabsTrigger>
            <TabsTrigger value="bullets">Generate Bullets</TabsTrigger>
          </TabsList>

          <TabsContent value="repos">
            <GitHubRepos
              selectedRepos={selectedRepos}
              onSelectRepos={(r) => setSelectedRepos(r.map((repo) => repo.id))}
            />
          </TabsContent>

          <TabsContent value="analyze" className="space-y-4">
            {repos.length > 0 ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {repos.slice(0, 10).map((repo) => (
                    <button
                      key={repo.name}
                      className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${analyzingRepo === repo.name ? 'border-foreground bg-foreground text-background' : 'hover:bg-muted'}`}
                      onClick={() => setAnalyzingRepo(repo.name)}
                    >
                      {repo.name}
                    </button>
                  ))}
                </div>
                {analyzingRepo && <GitHubAnalyzer repoName={analyzingRepo} />}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No repositories to analyze.</p>
            )}
          </TabsContent>

          <TabsContent value="bullets">
            <GitHubBulletGenerator
              selectedRepo={repos[0]?.name || ''}
              repos={repos}
              onAddToResume={(bullets) => {
                console.log('Adding bullets to resume:', bullets)
              }}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

export default function GitHubPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>}>
      <GitHubPageContent />
    </Suspense>
  )
}
