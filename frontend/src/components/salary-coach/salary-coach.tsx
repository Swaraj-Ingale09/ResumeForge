'use client'

import * as React from 'react'
import { NegotiationForm } from './negotiation-form'
import { MarketDataCard } from './market-data-card'
import { ScriptCard } from './script-card'
import { PracticeMode } from './practice-mode'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  DollarSign, MessageSquare, TrendingUp, Sparkles, History,
  FileText, Loader2, AlertCircle
} from 'lucide-react'

interface Script {
  id: string
  script_type: string
  content: string
  confidence_score: number
  created_at: string
}

interface Session {
  id: string
  target_role: string
  target_company: string
  offered_salary: string
  market_data: Record<string, unknown>
  scripts: Script[]
  created_at: string
}

interface PracticeFeedback {
  score: number
  strengths: string[]
  improvements: string[]
  better_response: string
  tone_analysis: string
  key_points_missed: string[]
}

export function SalaryCoach() {
  const [session, setSession] = React.useState<Session | null>(null)
  const [scripts, setScripts] = React.useState<Script[]>([])
  const [isCreating, setIsCreating] = React.useState(false)
  const [isLoadingScripts, setIsLoadingScripts] = React.useState(false)
  const [isPracticing, setIsPracticing] = React.useState(false)
  const [feedback, setFeedback] = React.useState<PracticeFeedback | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [activeTab, setActiveTab] = React.useState('scripts')
  const [sessions, setSessions] = React.useState<Session[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = React.useState(false)

  const loadHistory = React.useCallback(async () => {
    setIsLoadingHistory(true)
    try {
      const res = await fetch('/api/v1/salary-coach/sessions/', {
        credentials: 'include',
      })
      if (res.ok) {
        const data = await res.json()
        setSessions(data)
      }
    } catch {
      // silent
    } finally {
      setIsLoadingHistory(false)
    }
  }, [])

  React.useEffect(() => {
    loadHistory()
  }, [loadHistory])

  const createSession = React.useCallback(async (payload: {
    target_role: string
    target_company: string
    offered_salary: number
  }) => {
    setIsCreating(true)
    setError(null)
    try {
      const res = await fetch('/api/v1/salary-coach/sessions/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to create session')
      }
      const data = await res.json()
      setSession(data)
      setSessions(prev => [data, ...prev])
      setActiveTab('scripts')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setIsCreating(false)
    }
  }, [])

  const loadScripts = React.useCallback(async (sessionId: string) => {
    setIsLoadingScripts(true)
    setError(null)
    try {
      const res = await fetch(
        `/api/v1/salary-coach/sessions/${sessionId}/scripts/`,
        { credentials: 'include' }
      )
      if (!res.ok) throw new Error('Failed to load scripts')
      const data = await res.json()
      setScripts(data.scripts)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setIsLoadingScripts(false)
    }
  }, [])

  const handlePractice = React.useCallback(async (
    sessionId: string,
    userResponse: string,
    scriptType: string
  ) => {
    setIsPracticing(true)
    setFeedback(null)
    try {
      const res = await fetch(
        `/api/v1/salary-coach/sessions/${sessionId}/practice/`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ user_response: userResponse, script_type: scriptType }),
        }
      )
      if (!res.ok) throw new Error('Practice request failed')
      const data = await res.json()
      setFeedback(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setIsPracticing(false)
    }
  }, [])

  const selectSession = React.useCallback((s: Session) => {
    setSession(s)
    setScripts(s.scripts || [])
    setActiveTab('scripts')
  }, [])

  return (
    <div className="space-y-6">
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="flex items-center gap-3 py-3">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <p className="text-sm text-red-700">{error}</p>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              onClick={() => setError(null)}
            >
              Dismiss
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <NegotiationForm onSubmit={createSession} isLoading={isCreating} />
        </div>

        <div>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="h-4 w-4" />
                Recent Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingHistory ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                </div>
              ) : sessions.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  No sessions yet. Create one to get started.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {sessions.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => selectSession(s)}
                      className={`w-full text-left rounded-lg border p-3 text-sm transition-colors ${
                        session?.id === s.id
                          ? 'border-black bg-gray-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="font-medium truncate">{s.target_role}</div>
                      <div className="text-gray-500 truncate">{s.target_company}</div>
                      <div className="text-xs text-gray-400 mt-1">
                        ${Number(s.offered_salary).toLocaleString()}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {session && (
        <div className="space-y-6">
          <MarketDataCard marketData={session.market_data} />

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="scripts" className="gap-2">
                <FileText className="h-4 w-4" />
                Scripts
              </TabsTrigger>
              <TabsTrigger value="practice" className="gap-2">
                <MessageSquare className="h-4 w-4" />
                Practice
              </TabsTrigger>
            </TabsList>

            <TabsContent value="scripts" className="mt-4">
              {isLoadingScripts ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                  <span className="ml-3 text-sm text-gray-500">
                    Generating negotiation scripts...
                  </span>
                </div>
              ) : scripts.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Sparkles className="h-8 w-8 text-gray-400 mb-3" />
                    <p className="text-gray-500 mb-4">
                      Generate AI-powered negotiation scripts
                    </p>
                    <Button
                      onClick={() => loadScripts(session.id)}
                      className="gap-2"
                    >
                      <Sparkles className="h-4 w-4" />
                      Generate Scripts
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {scripts.map((script) => (
                    <ScriptCard key={script.id} script={script} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="practice" className="mt-4">
              <PracticeMode
                sessionId={session.id}
                session={session}
                onPractice={handlePractice}
                feedback={feedback}
                isPracticing={isPracticing}
              />
            </TabsContent>
          </Tabs>
        </div>
      )}

      {!session && !isCreating && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-gray-100 p-4 mb-4">
              <DollarSign className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium mb-2">Start Negotiating</h3>
            <p className="text-sm text-gray-500 text-center max-w-md">
              Enter your target role, company, and offered salary above to
              receive AI-powered negotiation scripts, market analysis, and
              interactive practice sessions.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
