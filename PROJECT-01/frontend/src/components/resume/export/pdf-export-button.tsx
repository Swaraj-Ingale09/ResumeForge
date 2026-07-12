'use client'

import React, { useState } from 'react'
import { PDFDownloadLink, PDFViewer } from '@react-pdf/renderer'
import { ResumePDFDocument } from '@/lib/pdf-templates'
import { useResumeStore } from '@/stores/resume-store'
import { Button } from '@/components/ui/button'
import { FileDown, Loader2, Eye, X } from 'lucide-react'

export function PDFExportButton() {
  const { currentResume, theme } = useResumeStore()
  const [showPreview, setShowPreview] = useState(false)

  if (!currentResume) return null

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <PDFDownloadLink
          document={<ResumePDFDocument resume={currentResume} theme={theme} />}
          fileName={`${currentResume.title || 'resume'}.pdf`}
        >
          {({ loading }) => (
            <Button disabled={loading} className="gap-2">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              {loading ? 'Generating...' : 'Download PDF'}
            </Button>
          )}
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

      {showPreview && (
        <div className="border rounded-lg overflow-hidden" style={{ height: '600px' }}>
          <PDFViewer width="100%" height="100%">
            <ResumePDFDocument resume={currentResume} theme={theme} />
          </PDFViewer>
        </div>
      )}
    </div>
  )
}
