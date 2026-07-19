'use client'

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { PDFDownloadLink, PDFViewer } from '@react-pdf/renderer'
import { ResumePDFDocument } from '@/lib/pdf-templates'
import { useResumeStore } from '@/stores/resume-store'
import { Button } from '@/components/ui/button'
import { FileDown, Loader2, Eye, X, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react'

interface PDFExportButtonProps {
  template?: string
  onExportStart?: () => void
  onExportComplete?: (duration: number) => void
  onExportError?: (error: Error) => void
}

export function PDFExportButton({
  template = 'default',
  onExportStart,
  onExportComplete,
  onExportError,
}: PDFExportButtonProps) {
  const { currentResume, theme } = useResumeStore()
  const [showPreview, setShowPreview] = useState(false)
  const [exportState, setExportState] = useState<'idle' | 'generating' | 'success' | 'error'>('idle')
  const [lastExportDuration, setLastExportDuration] = useState<number | null>(null)
  const startTimeRef = useRef<number>(0)

  // Memoize the PDF document to prevent unnecessary re-renders
  const pdfDocument = useMemo(() => {
    if (!currentResume) return null
    return <ResumePDFDocument resume={currentResume} theme={theme} />
  }, [currentResume, theme])

  // Memoize the filename
  const fileName = useMemo(() => {
    if (!currentResume) return 'resume.pdf'
    return `${currentResume.title || 'resume'}.pdf`
  }, [currentResume])

  // Handle export start
  const handleExportStart = useCallback(() => {
    startTimeRef.current = performance.now()
    setExportState('generating')
    onExportStart?.()
  }, [onExportStart])

  // Handle export complete
  const handleExportComplete = useCallback(() => {
    const duration = performance.now() - startTimeRef.current
    setLastExportDuration(Math.round(duration))
    setExportState('success')
    onExportComplete?.(duration)

    // Reset success state after 3 seconds
    setTimeout(() => setExportState('idle'), 3000)
  }, [onExportComplete])

  // Handle export error
  const handleExportError = useCallback((error: Error) => {
    setExportState('error')
    onExportError?.(error)

    // Reset error state after 5 seconds
    setTimeout(() => setExportState('idle'), 5000)
  }, [onExportError])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Cancel any pending state updates
    }
  }, [])

  if (!currentResume) return null

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <PDFDownloadLink
          document={<ResumePDFDocument resume={currentResume} theme={theme} />}
          fileName={fileName}
          onBlobAvailable={(blob) => {
            // Trigger download
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = fileName
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
          }}
        >
          {({ loading, error }) => {
            // Handle loading state
            if (loading && exportState !== 'generating') {
              handleExportStart()
            }

            // Handle completion
            if (!loading && exportState === 'generating') {
              handleExportComplete()
            }

            // Handle error
            if (error) {
              handleExportError(error)
            }

            return (
              <Button
                disabled={loading}
                className="gap-2"
                variant={exportState === 'error' ? 'destructive' : 'default'}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : exportState === 'success' ? (
                  <CheckCircle className="h-4 w-4" />
                ) : exportState === 'error' ? (
                  <AlertCircle className="h-4 w-4" />
                ) : (
                  <FileDown className="h-4 w-4" />
                )}
                {loading
                  ? 'Generating...'
                  : exportState === 'success'
                  ? 'Downloaded!'
                  : exportState === 'error'
                  ? 'Error'
                  : 'Download PDF'}
              </Button>
            )
          }}
        </PDFDownloadLink>

        <Button
          variant="outline"
          onClick={() => setShowPreview(!showPreview)}
          className="gap-2"
        >
          {showPreview ? (
            <X className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
          {showPreview ? 'Hide' : 'Preview'} PDF
        </Button>
      </div>

      {/* Export stats */}
      {lastExportDuration && (
        <div className="text-xs text-muted-foreground">
          Last export: {lastExportDuration}ms
        </div>
      )}

      {/* PDF Preview */}
      {showPreview && (
        <div className="border rounded-lg overflow-hidden" style={{ height: '600px' }}>
          <PDFViewer width="100%" height="100%">
            {pdfDocument}
          </PDFViewer>
        </div>
      )}
    </div>
  )
}
