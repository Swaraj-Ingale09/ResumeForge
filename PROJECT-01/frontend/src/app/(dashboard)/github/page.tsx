'use client'

import * as React from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { GitHubConnect } from '@/components/github/github-connect'
import { GitHubRepos } from '@/components/github/github-repos'
import { GitHubAnalyzer } from '@/components/github/github-analyzer'
import { GitHubBulletGenerator } from '@/components/github/github-bullet-generator'

export default function GitHubPage() {
  const [isConnected, setIsConnected] = React.useState(false)
  const [selectedRepos, setSelectedRepos] = React.useState<string[]>([])
  const [analyzingRepo, setAnalyzingRepo] = React.useState<string | null>(null)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">GitHub Intelligence</h1>
        <p className="mt-1 text-gray-500">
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
              onSelectRepos={(repos) => setSelectedRepos(repos.map((r) => r.id))}
            />
          </TabsContent>

          <TabsContent value="analyze" className="space-y-4">
            <GitHubAnalyzer
              repoName="resumeforge"
              isAnalyzing={false}
            />
          </TabsContent>

          <TabsContent value="bullets">
            <GitHubBulletGenerator
              selectedRepo="resumeforge"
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
