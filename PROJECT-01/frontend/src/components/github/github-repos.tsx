'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Star, GitFork, ExternalLink, Search, Grid3X3, List, Check } from 'lucide-react'

interface Repo {
  id: string
  name: string
  description: string
  language: string
  stars: number
  forks: number
  updated_at: string
  url: string
  topics: string[]
}

interface GitHubReposProps {
  onSelectRepos?: (repos: Repo[]) => void
  selectedRepos?: string[]
}

const languageColors: Record<string, string> = {
  JavaScript: 'bg-yellow-400',
  TypeScript: 'bg-blue-500',
  Python: 'bg-green-500',
  Java: 'bg-orange-500',
  'C++': 'bg-pink-500',
  Go: 'bg-cyan-500',
  Rust: 'bg-amber-600',
  Ruby: 'bg-red-500',
  PHP: 'bg-purple-500',
  Swift: 'bg-orange-400',
}

const mockRepos: Repo[] = [
  {
    id: '1',
    name: 'resumeforge',
    description: 'AI-powered resume builder with real-time analysis and optimization',
    language: 'TypeScript',
    stars: 42,
    forks: 8,
    updated_at: '2026-06-10',
    url: 'https://github.com/user/resumeforge',
    topics: ['nextjs', 'react', 'supabase'],
  },
  {
    id: '2',
    name: 'taskflow-api',
    description: 'RESTful API for task management with authentication and real-time updates',
    language: 'Python',
    stars: 28,
    forks: 5,
    updated_at: '2026-06-08',
    url: 'https://github.com/user/taskflow-api',
    topics: ['fastapi', 'python', 'postgresql'],
  },
  {
    id: '3',
    name: 'portfolio-site',
    description: 'Personal portfolio website built with Next.js and Tailwind CSS',
    language: 'TypeScript',
    stars: 15,
    forks: 3,
    updated_at: '2026-06-05',
    url: 'https://github.com/user/portfolio-site',
    topics: ['nextjs', 'tailwindcss'],
  },
  {
    id: '4',
    name: 'weather-dashboard',
    description: 'Interactive weather dashboard with location-based forecasting',
    language: 'JavaScript',
    stars: 22,
    forks: 6,
    updated_at: '2026-05-28',
    url: 'https://github.com/user/weather-dashboard',
    topics: ['react', 'chartjs', 'api'],
  },
  {
    id: '5',
    name: 'ecommerce-backend',
    description: 'Scalable e-commerce backend with payment processing and inventory',
    language: 'Java',
    stars: 35,
    forks: 12,
    updated_at: '2026-05-20',
    url: 'https://github.com/user/ecommerce-backend',
    topics: ['spring-boot', 'java', 'microservices'],
  },
  {
    id: '6',
    name: 'cli-tools',
    description: 'Collection of useful CLI tools for developers',
    language: 'Go',
    stars: 18,
    forks: 4,
    updated_at: '2026-05-15',
    url: 'https://github.com/user/cli-tools',
    topics: ['go', 'cli', 'developer-tools'],
  },
]

export function GitHubRepos({ onSelectRepos, selectedRepos: externalSelected }: GitHubReposProps) {
  const [repos] = React.useState<Repo[]>(mockRepos)
  const [selected, setSelected] = React.useState<string[]>(externalSelected || [])
  const [search, setSearch] = React.useState('')
  const [languageFilter, setLanguageFilter] = React.useState('all')
  const [sortBy, setSortBy] = React.useState('stars')
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid')

  const languages = React.useMemo(() => {
    const langs = new Set(repos.map((r) => r.language))
    return ['all', ...Array.from(langs)]
  }, [repos])

  const filteredRepos = React.useMemo(() => {
    let result = [...repos]
    if (search) {
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(search.toLowerCase()) ||
          r.description.toLowerCase().includes(search.toLowerCase())
      )
    }
    if (languageFilter !== 'all') {
      result = result.filter((r) => r.language === languageFilter)
    }
    result.sort((a, b) => {
      if (sortBy === 'stars') return b.stars - a.stars
      if (sortBy === 'forks') return b.forks - a.forks
      if (sortBy === 'updated') return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      return a.name.localeCompare(b.name)
    })
    return result
  }, [repos, search, languageFilter, sortBy])

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
      onSelectRepos?.(repos.filter((r) => next.includes(r.id)))
      return next
    })
  }

  const selectAll = () => {
    const allIds = filteredRepos.map((r) => r.id)
    setSelected(allIds)
    onSelectRepos?.(filteredRepos)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search repositories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={languageFilter} onValueChange={setLanguageFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              {languages.map((lang) => (
                <SelectItem key={lang} value={lang}>
                  {lang === 'all' ? 'All Languages' : lang}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="stars">Stars</SelectItem>
              <SelectItem value="forks">Forks</SelectItem>
              <SelectItem value="updated">Recently Updated</SelectItem>
              <SelectItem value="name">Name</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">{selected.length} selected</span>
          <Button variant="outline" size="sm" onClick={selectAll}>Select All</Button>
          <div className="flex rounded-lg border border-gray-200">
            <button
              className={`p-2 rounded-l-lg transition-colors ${viewMode === 'grid' ? 'bg-black text-white' : 'hover:bg-gray-50'}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              className={`p-2 rounded-r-lg transition-colors ${viewMode === 'list' ? 'bg-black text-white' : 'hover:bg-gray-50'}`}
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRepos.map((repo) => (
            <Card
              key={repo.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selected.includes(repo.id) ? 'ring-2 ring-black' : ''
              }`}
              onClick={() => toggleSelect(repo.id)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold truncate">{repo.name}</h3>
                      {selected.includes(repo.id) && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-black text-white">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">{repo.description}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <div className={`h-3 w-3 rounded-full ${languageColors[repo.language] || 'bg-gray-400'}`} />
                      <span className="text-xs text-gray-600">{repo.language}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Star className="h-3 w-3" />
                      {repo.stars}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <GitFork className="h-3 w-3" />
                      {repo.forks}
                    </div>
                  </div>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-black transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
                {repo.topics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {repo.topics.map((topic) => (
                      <Badge key={topic} variant="secondary" className="text-xs">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredRepos.map((repo) => (
            <div
              key={repo.id}
              className={`flex items-center justify-between rounded-lg border p-4 cursor-pointer transition-all hover:bg-gray-50 ${
                selected.includes(repo.id) ? 'border-black bg-gray-50' : 'border-gray-200'
              }`}
              onClick={() => toggleSelect(repo.id)}
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                {selected.includes(repo.id) && (
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-white">
                    <Check className="h-3 w-3" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold">{repo.name}</h3>
                    <div className="flex items-center gap-1.5">
                      <div className={`h-2.5 w-2.5 rounded-full ${languageColors[repo.language] || 'bg-gray-400'}`} />
                      <span className="text-xs text-gray-500">{repo.language}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 truncate">{repo.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Star className="h-3.5 w-3.5" />
                  {repo.stars}
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <GitFork className="h-3.5 w-3.5" />
                  {repo.forks}
                </div>
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-black transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredRepos.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No repositories found matching your criteria.</p>
        </div>
      )}
    </div>
  )
}
