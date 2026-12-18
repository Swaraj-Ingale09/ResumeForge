'use client'

import * as React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { useUIStore } from '@/stores/ui-store'
import { api } from '@/lib/api'
import { Unlink, ExternalLink, Loader2, CheckCircle2, RefreshCw } from 'lucide-react'

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  )
}

interface GitHubUser {
  username: string
  display_name: string
  avatar_url: string
  bio: string
  public_repos: number
  followers: number
  following: number
}

interface GitHubRepo {
  id: string
  name: string
  full_name: string
  description: string
  language: string
  stars_count: number
  forks_count: number
  url: string
}

interface GitHubConnectProps {
  onConnect?: () => void
  onDisconnect?: () => void
}

export function GitHubConnect({ onConnect, onDisconnect }: GitHubConnectProps) {
  const [isConnected, setIsConnected] = React.useState(false)
  const [isConnecting, setIsConnecting] = React.useState(false)
  const [isSyncing, setIsSyncing] = React.useState(false)
  const [user, setUser] = React.useState<GitHubUser | null>(null)
  const [repositories, setRepositories] = React.useState<GitHubRepo[]>([])
  const { addToast } = useUIStore()

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const githubToken = params.get('github_token')
    const error = params.get('error')
    const connected = params.get('connected')

    if (githubToken) {
      window.history.replaceState({}, '', '/github')
      syncWithToken(githubToken)
      return
    }

    if (error) {
      const errorMessages: Record<string, string> = {
        no_code: 'Authorization failed - no code received',
        token_exchange_failed: 'Failed to exchange code for token',
        sync_failed: 'Failed to sync GitHub profile',
      }
      addToast({ title: errorMessages[error] || 'GitHub connection failed', variant: 'error' })
      window.history.replaceState({}, '', '/github')
    }

    if (connected === 'true') {
      addToast({ title: 'GitHub connected successfully!', variant: 'success' })
      window.history.replaceState({}, '', '/github')
    }

    checkConnection()
  }, [])

  async function syncWithToken(token: string) {
    try {
      const result = await api.post<{ profile: GitHubUser }>('/github/profile/sync/', { access_token: token })
      if (result.profile) {
        setUser(result.profile)
        setIsConnected(true)
        onConnect?.()
        loadRepositories()
        addToast({ title: 'GitHub connected successfully!', variant: 'success' })
      }
    } catch {
      addToast({ title: 'Failed to sync GitHub profile', variant: 'error' })
    }
  }

  async function checkConnection() {
    try {
      const data = await api.get<GitHubUser & { id?: string }>('/github/profile/')
      if (data.username) {
        setUser(data)
        setIsConnected(true)
        onConnect?.()
        loadRepositories()
      }
    } catch {
      // Not connected
    }
  }

  async function loadRepositories() {
    try {
      const data = await api.get<{ results: GitHubRepo[]; count: number }>('/github/profile/repositories/')
      setRepositories(data.results || [])
    } catch {
      setRepositories([])
    }
  }

  const handleConnect = async () => {
    setIsConnecting(true)
    try {
      const state = crypto.randomUUID()
      sessionStorage.setItem('gh_oauth_state', state)
      const params = new URLSearchParams({
        client_id: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID || '',
        scope: 'read:user user:email repo',
        state,
      })
      const githubUrl = `https://github.com/login/oauth/authorize?${params}`
      window.location.href = githubUrl
    } catch {
      addToast({ title: 'Failed to start GitHub connection', variant: 'error' })
      setIsConnecting(false)
    }
  }

  const handleSync = async () => {
    setIsSyncing(true)
    try {
      const result = await api.post<{ profile: GitHubUser }>('/github/profile/sync/', {})
      if (result.profile) {
        setUser(result.profile)
      }
      addToast({ title: 'GitHub profile synced', variant: 'success' })
      loadRepositories()
    } catch {
      addToast({ title: 'Failed to sync', variant: 'error' })
    } finally {
      setIsSyncing(false)
    }
  }

  const handleDisconnect = async () => {
    try {
      await api.delete('/github/profile/disconnect/')
    } catch {
      // Continue with local disconnect
    }
    setUser(null)
    setRepositories([])
    setIsConnected(false)
    addToast({ title: 'GitHub disconnected', variant: 'default' })
    onDisconnect?.()
  }

  if (isConnected && user) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar src={user.avatar_url} alt={user.display_name || user.username} />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold">{user.display_name || user.username}</h3>
                    <Badge variant="default" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Connected
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">@{user.username}</p>
                  {user.bio && <p className="mt-1 text-sm text-muted-foreground">{user.bio}</p>}
                  <div className="mt-2 flex gap-4 text-sm text-muted-foreground">
                    <span>{user.public_repos} repos</span>
                    <span>{user.followers} followers</span>
                    <span>{user.following} following</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="gap-2" onClick={handleSync} disabled={isSyncing}>
                  <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  Sync
                </Button>
                <a href={`https://github.com/${user.username}`} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-2">
                    <ExternalLink className="h-4 w-4" />
                    Profile
                  </Button>
                </a>
                <Button variant="outline" size="sm" className="gap-2 text-red-600 hover:text-red-700" onClick={handleDisconnect}>
                  <Unlink className="h-4 w-4" />
                  Disconnect
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {repositories.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Repositories</CardTitle>
              <CardDescription>{repositories.length} repositories synced</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {repositories.slice(0, 10).map((repo) => (
                  <div key={repo.id} className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/30">
                    <div>
                      <a href={repo.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                        {repo.name}
                      </a>
                      {repo.description && <p className="text-sm text-muted-foreground mt-0.5">{repo.description}</p>}
                      <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                        {repo.language && <span>{repo.language}</span>}
                        {repo.stars_count > 0 && <span>&#9733; {repo.stars_count}</span>}
                        {repo.forks_count > 0 && <span>&#9906; {repo.forks_count}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GithubIcon className="h-5 w-5" />
          GitHub Integration
        </CardTitle>
        <CardDescription>
          Connect your GitHub account to analyze your repositories and generate resume content.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-4 rounded-full bg-muted p-4">
            <GithubIcon className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-lg font-bold">Connect your GitHub</h3>
          <p className="mb-6 max-w-sm text-sm text-muted-foreground">
            We&apos;ll analyze your repositories to extract tech stacks, generate professional bullet points,
            and showcase your contributions.
          </p>
          <Button onClick={handleConnect} disabled={isConnecting} className="gap-2">
            {isConnecting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Connecting...</>
            ) : (
              <><GithubIcon className="h-4 w-4" /> Connect GitHub</>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
