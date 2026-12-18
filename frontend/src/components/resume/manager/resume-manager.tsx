'use client'

import React, { useState } from 'react'
import { useResumeManagerStore, type ResumeVersion } from '@/stores/resume-manager-store'
import { useResumeStore } from '@/stores/resume-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Plus, Copy, Trash2, Edit3, Check, X, FileText,
  Target, Calendar, Tag, MoreVertical, Search,
  ArrowUpDown, Sparkles, GitCompare
} from 'lucide-react'
import { VersionCompareSidebar } from '@/components/resume/version-compare/version-compare-sidebar'
import { VersionCompareViewer } from '@/components/resume/version-compare/version-compare-viewer'

export function ResumeManager() {
  const {
    versions, activeVersionId, createVersion, duplicateVersion,
    deleteVersion, renameVersion, setActiveVersion, addTag, removeTag,
    compareMode, setCompareMode, compareVersionA, compareVersionB, setCompareVersions,
  } = useResumeManagerStore()
  const { currentResume, setCurrentResume } = useResumeStore()
  const [isCreating, setIsCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'score'>('date')

  const handleCreate = () => {
    if (!newName.trim()) return
    const id = createVersion(newName, currentResume || undefined)
    setNewName('')
    setIsCreating(false)
  }

  const handleSelect = (version: ResumeVersion) => {
    setActiveVersion(version.id)
    setCurrentResume(version.resume)
  }

  const filteredVersions = versions
    .filter(v => !searchQuery || v.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      if (sortBy === 'score') return (b.atsScore || 0) - (a.atsScore || 0)
      return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()
    })

  if (compareMode) {
    if (compareVersionA && compareVersionB) {
      const vA = versions.find((v) => v.id === compareVersionA)
      const vB = versions.find((v) => v.id === compareVersionB)
      if (vA && vB) {
        return (
          <VersionCompareViewer
            versionAName={vA.name}
            versionBName={vB.name}
            resumeA={vA.resume}
            resumeB={vB.resume}
            onClose={() => setCompareMode(false)}
          />
        )
      }
    }
    return (
      <VersionCompareSidebar
        onSelect={(a, b) => setCompareVersions(a.id, b.id)}
        onCancel={() => setCompareMode(false)}
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Resume Versions ({versions.length})</h3>
        <Button size="sm" onClick={() => setIsCreating(true)} className="gap-1">
          <Plus className="h-3 w-3" /> New Version
        </Button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-3.5 w-3.5 text-gray-400" />
          <Input
            placeholder="Search versions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSortBy(
            sortBy === 'date' ? 'name' : sortBy === 'name' ? 'score' : 'date'
          )}
          className="gap-1 text-xs"
        >
          <ArrowUpDown className="h-3 w-3" /> {sortBy === 'date' ? 'Date' : sortBy === 'name' ? 'Name' : 'Score'}
        </Button>
        {versions.length >= 2 && (
          <Button
            variant={compareMode ? 'default' : 'outline'}
            size="sm"
            onClick={() => setCompareMode(!compareMode)}
            className="gap-1 text-xs"
          >
            <GitCompare className="h-3 w-3" /> Compare
          </Button>
        )}
      </div>

      {isCreating && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
          <Input
            placeholder="Version name (e.g., Google SWE Application)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="mb-2 text-sm"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleCreate}>Create</Button>
            <Button size="sm" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {filteredVersions.map((version) => (
          <div
            key={version.id}
            className={`group rounded-lg border p-3 cursor-pointer transition-all ${
              activeVersionId === version.id
                ? 'border-black bg-gray-50 shadow-sm'
                : 'border-gray-200 hover:border-gray-400'
            }`}
            onClick={() => handleSelect(version)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                {editingId === version.id ? (
                  <div className="flex gap-1">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-6 text-xs"
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          renameVersion(version.id, editName)
                          setEditingId(null)
                        }
                      }}
                    />
                    <Button size="sm" variant="ghost" className="h-6 px-2" onClick={(e) => {
                      e.stopPropagation()
                      renameVersion(version.id, editName)
                      setEditingId(null)
                    }}>
                      <Check className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm font-medium truncate">{version.name}</p>
                )}

                <div className="flex items-center gap-2 mt-1">
                  {version.targetRole && (
                    <Badge variant="outline" className="text-xs">{version.targetRole}</Badge>
                  )}
                  {version.targetCompany && (
                    <Badge variant="secondary" className="text-xs">{version.targetCompany}</Badge>
                  )}
                  {version.atsScore !== undefined && (
                    <Badge variant={version.atsScore >= 80 ? 'default' : 'outline'} className="text-xs">
                      ATS: {version.atsScore}
                    </Badge>
                  )}
                </div>

                {version.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {version.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs gap-1">
                        {tag}
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            removeTag(version.id, tag)
                          }}
                          className="ml-0.5 hover:text-red-500"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}

                <p className="text-xs text-gray-400 mt-1">
                  Modified {new Date(version.lastModified).toLocaleDateString()}
                </p>
              </div>

              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    setEditingId(version.id)
                    setEditName(version.name)
                  }}
                >
                  <Edit3 className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    duplicateVersion(version.id, `${version.name} (Copy)`)
                  }}
                >
                  <Copy className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                  onClick={(e) => {
                    e.stopPropagation()
                    if (versions.length > 1) deleteVersion(version.id)
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        ))}

        {versions.length === 0 && (
          <div className="rounded-lg border border-dashed p-6 text-center">
            <FileText className="mx-auto h-8 w-8 text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">No resume versions yet</p>
            <p className="text-xs text-gray-400">Create versions for different job applications</p>
          </div>
        )}
      </div>
    </div>
  )
}
