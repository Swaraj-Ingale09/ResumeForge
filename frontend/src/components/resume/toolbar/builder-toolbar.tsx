'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { useUIStore } from '@/stores/ui-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { TemplateSelector } from '@/components/resume/preview/template-selector'
import { ThemeSwitcher } from '@/components/resume/theme/theme-switcher'
import { ResumeImport } from '@/components/resume/import/resume-import'
import { ResumeExport } from '@/components/resume/export/resume-export'
import { AIWriterDialog } from '@/components/resume/ai-writer/ai-writer-dialog'
import { LocalResumeActions } from '@/components/resume/local-actions'
import {
  Save,
  Download,
  Upload,
  Palette,
  Layout,
  Check,
  ChevronDown,
  FileText,
  Undo2,
  Redo2,
  Keyboard,
  Wand2,
  FileDown,
} from 'lucide-react'
import { ATSHud } from '@/components/resume/panels/ats-hud'
import { RESUME_TEMPLATES } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function BuilderToolbar() {
  const {
    currentResume,
    setCurrentResume,
    isSaving,
    lastSavedAt,
    setLastSavedAt,
    autoSaveEnabled,
    setAutoSaveEnabled,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useResumeStore()
  const { addToast } = useUIStore()
  const [showTemplateDialog, setShowTemplateDialog] = React.useState(false)
  const [showThemeDialog, setShowThemeDialog] = React.useState(false)
  const [showImportDialog, setShowImportDialog] = React.useState(false)
  const [showExportDialog, setShowExportDialog] = React.useState(false)
  const [showAIWriterDialog, setShowAIWriterDialog] = React.useState(false)

  // Auto-save is handled by the resume store (debounced backend API calls)

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSave()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentResume, undo, redo])

  if (!currentResume) return null

  const handleSave = () => {
    if (!currentResume) return
    setLastSavedAt(new Date().toISOString())
    addToast({ title: 'Resume saved', variant: 'success' })
  }

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentResume({ ...currentResume, title: e.target.value })
  }

  const currentTemplateName =
    RESUME_TEMPLATES.find((t) => t.id === currentResume.template)?.name || 'Modern'

  return (
    <>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-2.5 shadow-sm">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-gray-400" />
          <Input
            value={currentResume.title}
            onChange={handleTitleChange}
            className="h-auto w-48 border-none p-0 text-base font-semibold focus-visible:ring-0"
            placeholder="Resume Title"
          />
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Undo/Redo */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={undo}
            disabled={!canUndo}
            className="h-8 w-8"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={redo}
            disabled={!canRedo}
            className="h-8 w-8"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="h-4 w-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-6" />

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-gray-50">
            <Layout className="h-3.5 w-3.5" />
            {currentTemplateName}
            <ChevronDown className="h-3 w-3 text-gray-400" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Templates</DropdownMenuLabel>
            {RESUME_TEMPLATES.map((template) => (
              <DropdownMenuItem
                key={template.id}
                onClick={() => {
                  setCurrentResume({ ...currentResume, template: template.id })
                }}
              >
                <div className="flex items-center gap-2">
                  {currentResume.template === template.id && (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  <span className={currentResume.template === template.id ? 'font-medium' : ''}>
                    {template.name}
                  </span>
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setShowTemplateDialog(true)}>
              Browse all templates
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowThemeDialog(true)}
          className="gap-1.5"
        >
          <Palette className="h-3.5 w-3.5" /> Theme
        </Button>

        <Separator orientation="vertical" className="h-6" />

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowImportDialog(true)}
          className="gap-1.5"
        >
          <Upload className="h-3.5 w-3.5" /> Import
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAIWriterDialog(true)}
          className="gap-1.5 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
        >
          <Wand2 className="h-3.5 w-3.5" /> AI Writer
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-gray-50">
            <Download className="h-3.5 w-3.5" /> Export
            <ChevronDown className="h-3 w-3 text-gray-400" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Export Format</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setShowExportDialog(true)}>
              <FileDown className="mr-2 h-4 w-4" />
              All Formats (PDF, DOCX, Text)
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">Quick Export</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setShowExportDialog(true)}>
              <FileDown className="mr-2 h-4 w-4" />
              Download PDF
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={async () => {
                if (!currentResume) return
                try {
                  const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'}/pdf/resumes/${currentResume.id}/export/docx/?style=professional`,
                    { credentials: 'include' },
                  )
                  if (!response.ok) throw new Error('Export failed')
                  const blob = await response.blob()
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `${currentResume.title || 'resume'}.docx`
                  a.click()
                  URL.revokeObjectURL(url)
                  addToast({ title: 'DOCX exported successfully', variant: 'success' })
                } catch {
                  addToast({ title: 'Failed to export DOCX', variant: 'error' })
                }
              }}
            >
              <FileText className="mr-2 h-4 w-4" />
              Download DOCX
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="h-6" />

        <LocalResumeActions />

        <Separator orientation="vertical" className="h-6" />

        <ATSHud />

        <Separator orientation="vertical" className="h-6" />

        {/* Auto-save toggle */}
        <button
          onClick={() => setAutoSaveEnabled(!autoSaveEnabled)}
          className={cn(
            'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
            autoSaveEnabled
              ? 'bg-green-50 text-green-700 hover:bg-green-100'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          )}
          title={autoSaveEnabled ? 'Auto-save enabled' : 'Auto-save disabled'}
        >
          <div className={cn('h-1.5 w-1.5 rounded-full', autoSaveEnabled ? 'bg-green-500' : 'bg-gray-400')} />
          Auto-save
        </button>

        <Button
          onClick={handleSave}
          size="sm"
          className="gap-1.5"
        >
          <Save className="h-3.5 w-3.5" />
          Save
        </Button>

        {lastSavedAt && (
          <span className="ml-1 text-xs text-gray-400">
            Saved {new Date(lastSavedAt).toLocaleTimeString()}
          </span>
        )}

        <div className="ml-auto flex items-center gap-1 text-xs text-gray-400">
          <Keyboard className="h-3 w-3" />
          <span>Ctrl+S</span>
        </div>
      </div>

      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Choose Template</DialogTitle>
          </DialogHeader>
          <TemplateSelector onSelect={() => setShowTemplateDialog(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={showThemeDialog} onOpenChange={setShowThemeDialog}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Customize Theme</DialogTitle>
          </DialogHeader>
          <ThemeSwitcher />
        </DialogContent>
      </Dialog>

      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Import Resume</DialogTitle>
          </DialogHeader>
          <ResumeImport onClose={() => setShowImportDialog(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Export Resume</DialogTitle>
          </DialogHeader>
          <ResumeExport onClose={() => setShowExportDialog(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={showAIWriterDialog} onOpenChange={setShowAIWriterDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-purple-600" /> AI Resume Writer
            </DialogTitle>
          </DialogHeader>
          <AIWriterDialog />
        </DialogContent>
      </Dialog>
    </>
  )
}
