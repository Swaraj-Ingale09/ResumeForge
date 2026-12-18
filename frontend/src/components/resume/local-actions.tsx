'use client'
import React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { Button } from '@/components/ui/button'
import { useUIStore } from '@/stores/ui-store'
import { Download, Upload } from 'lucide-react'

export function LocalResumeActions() {
  const { currentResume, exportResume, importResume } = useResumeStore()
  const { addToast } = useUIStore()
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleExport = () => {
    if (!currentResume) return
    exportResume()
    addToast({ title: 'Resume downloaded as JSON', variant: 'success' })
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await importResume(file)
      addToast({ title: 'Resume imported successfully', variant: 'success' })
    } catch {
      addToast({ title: 'Failed to import resume', variant: 'error' })
    }
    e.target.value = ''
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImport}
        className="hidden"
      />
      <Button variant="outline" size="sm" onClick={handleExport} className="gap-1.5">
        <Download className="h-3.5 w-3.5" /> Save to Disk
      </Button>
      <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="gap-1.5">
        <Upload className="h-3.5 w-3.5" /> Load from Disk
      </Button>
    </>
  )
}
