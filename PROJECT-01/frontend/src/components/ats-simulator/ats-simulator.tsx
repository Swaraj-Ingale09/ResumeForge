'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ParsedOutput } from './parsed-output'
import { AtsReport } from './ats-report'
import { FormatChecker } from './format-checker'
import {
  Upload,
  FileText,
  Play,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Search,
  Eye,
  RefreshCw,
} from 'lucide-react'

interface AtsSimulatorProps {
  onUpload?: (file: File) => void
  onSimulate?: () => void
  isSimulating?: boolean
  className?: string
}

export function AtsSimulator({
  onUpload,
  onSimulate,
  isSimulating = false,
  className,
}: AtsSimulatorProps) {
  const [file, setFile] = React.useState<File | null>(null)
  const [simulationComplete, setSimulationComplete] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState('upload')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      onUpload?.(selectedFile)
    }
  }

  const handleSimulate = () => {
    onSimulate?.()
    setSimulationComplete(true)
    setActiveTab('parsed')
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start">
          <TabsTrigger value="upload">
            <Upload className="mr-2 h-4 w-4" />
            Upload Resume
          </TabsTrigger>
          <TabsTrigger value="parsed">
            <Eye className="mr-2 h-4 w-4" />
            Parsed Output
          </TabsTrigger>
          <TabsTrigger value="report">
            <FileText className="mr-2 h-4 w-4" />
            ATS Report
          </TabsTrigger>
          <TabsTrigger value="format">
            <Search className="mr-2 h-4 w-4" />
            Format Check
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload Your Resume</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-12 hover:border-gray-400 transition-colors">
                <Upload className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  Drag & drop your resume here
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  or click to browse files
                </p>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                  id="resume-upload"
                />
                <label htmlFor="resume-upload" className="cursor-pointer inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors border border-gray-200 bg-white text-black hover:bg-gray-100 rounded-full px-5 py-2.5 text-base h-10">
                  <Upload className="mr-2 h-4 w-4" />
                  Choose File
                </label>
                <p className="mt-4 text-xs text-gray-400">
                  Supports PDF, DOC, DOCX (Max 5MB)
                </p>
              </div>

              {file && (
                <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-gray-600" />
                    <div>
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-gray-500">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <Button onClick={handleSimulate} disabled={isSimulating}>
                    {isSimulating ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Parsing...
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" />
                        Simulate ATS Parse
                      </>
                    )}
                  </Button>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-lg border p-4">
                  <CheckCircle2 className="h-8 w-8 text-green-500 mb-2" />
                  <h3 className="font-medium">PDF Support</h3>
                  <p className="text-sm text-gray-500">Parse text from PDF resumes</p>
                </div>
                <div className="rounded-lg border p-4">
                  <CheckCircle2 className="h-8 w-8 text-green-500 mb-2" />
                  <h3 className="font-medium">DOCX Support</h3>
                  <p className="text-sm text-gray-500">Parse Word documents</p>
                </div>
                <div className="rounded-lg border p-4">
                  <AlertCircle className="h-8 w-8 text-yellow-500 mb-2" />
                  <h3 className="font-medium">Layout Detection</h3>
                  <p className="text-sm text-gray-500">Detect tables, columns, images</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="parsed" className="mt-6">
          {simulationComplete ? (
            <ParsedOutput />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Eye className="h-12 w-12 text-gray-300 mb-4" />
                <p className="text-gray-500">Upload and parse a resume first</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setActiveTab('upload')}
                >
                  Go to Upload
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="report" className="mt-6">
          {simulationComplete ? (
            <AtsReport />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-gray-300 mb-4" />
                <p className="text-gray-500">Upload and parse a resume first</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setActiveTab('upload')}
                >
                  Go to Upload
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="format" className="mt-6">
          {simulationComplete ? (
            <FormatChecker />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Search className="h-12 w-12 text-gray-300 mb-4" />
                <p className="text-gray-500">Upload and parse a resume first</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setActiveTab('upload')}
                >
                  Go to Upload
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
