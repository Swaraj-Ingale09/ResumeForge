'use client'

import * as React from 'react'
import { useResumeManagerStore, type ResumeVersion } from '@/stores/resume-manager-store'
import { useResumeStore } from '@/stores/resume-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  GitCompare,
  Search,
  ArrowUpDown,
  Check,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface VersionCompareSidebarProps {
  onSelect: (versionA: ResumeVersion, versionB: ResumeVersion) => void
  onCancel: () => void
}

export function VersionCompareSidebar({ onSelect, onCancel }: VersionCompareSidebarProps) {
  const { versions } = useResumeManagerStore()
  const { currentResume } = useResumeStore()
  const [selectedA, setSelectedA] = React.useState<string | null>(null)
  const [selectedB, setSelectedB] = React.useState<string | null>(null)
  const [searchQuery, setSearchQuery] = React.useState('')

  const filteredVersions = versions.filter(
    (v) => !searchQuery || v.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSelect = (id: string) => {
    if (selectedA === null) {
      setSelectedA(id)
    } else if (selectedB === null && id !== selectedA) {
      setSelectedB(id)
    } else {
      setSelectedA(id)
      setSelectedB(null)
    }
  }

  const handleCompare = () => {
    if (!selectedA || !selectedB) return
    const versionA = versions.find((v) => v.id === selectedA)
    const versionB = versions.find((v) => v.id === selectedB)
    if (versionA && versionB) {
      onSelect(versionA, versionB)
    }
  }

  const isSelected = (id: string) => id === selectedA || id === selectedB
  const getSelectionLabel = (id: string) => {
    if (id === selectedA) return 'A'
    if (id === selectedB) return 'B'
    return null
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold flex items-center gap-2">
          <GitCompare className="h-4 w-4" /> Compare Versions
        </h4>
        <Button variant="ghost" size="sm" onClick={onCancel} className="h-7 text-xs">
          <X className="h-3 w-3 mr-1" /> Cancel
        </Button>
      </div>

      <p className="text-xs text-gray-500">
        Select two versions to compare side by side.
      </p>

      <div className="relative">
        <Search className="absolute left-2 top-2.5 h-3.5 w-3.5 text-gray-400" />
        <Input
          placeholder="Search versions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-8 h-8 text-xs"
        />
      </div>

      <div className="flex items-center gap-2 text-xs">
        <Badge variant={selectedA ? 'default' : 'secondary'} className="gap-1">
          {selectedA ? <Check className="h-2.5 w-2.5" /> : <span className="h-2.5 w-2.5" />}
          Version A
        </Badge>
        <span className="text-gray-400">vs</span>
        <Badge variant={selectedB ? 'default' : 'secondary'} className="gap-1">
          {selectedB ? <Check className="h-2.5 w-2.5" /> : <span className="h-2.5 w-2.5" />}
          Version B
        </Badge>
      </div>

      <div className="max-h-60 space-y-1.5 overflow-y-auto">
        {filteredVersions.map((version) => {
          const label = getSelectionLabel(version.id)
          return (
            <button
              key={version.id}
              onClick={() => handleSelect(version.id)}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg border p-2.5 text-left text-xs transition-all',
                isSelected(version.id)
                  ? 'border-purple-300 bg-purple-50'
                  : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
              )}
            >
              {label && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple-500 text-[10px] font-bold text-white">
                  {label}
                </span>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{version.name}</p>
                <p className="text-gray-400">
                  {new Date(version.lastModified).toLocaleDateString()}
                </p>
              </div>
              {version.atsScore !== undefined && (
                <Badge variant="outline" className="text-[10px] shrink-0">
                  ATS: {version.atsScore}
                </Badge>
              )}
            </button>
          )
        })}
      </div>

      <Button
        onClick={handleCompare}
        disabled={!selectedA || !selectedB}
        className="w-full gap-2"
        size="sm"
      >
        <GitCompare className="h-3.5 w-3.5" />
        Compare Selected
      </Button>
    </div>
  )
}
