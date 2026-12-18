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
import { parseFile } from '@/lib/file-parser'
import { analyzeResume, type AtsAnalysisResult } from '@/lib/ats-simulator-engine'
import {
  Upload,
  FileText,
  Play,
  AlertCircle,
  CheckCircle2,
  Eye,
  RefreshCw,
  Loader2,
} from 'lucide-react'

interface AtsSimulatorProps {
  className?: string
}

export function AtsSimulator({ className }: AtsSimulatorProps) {
  const [file, setFile] = React.useState<File | null>(null)
  const [isParsing, setIsParsing] = React.useState(false)
  const [simulationComplete, setSimulationComplete] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState('upload')
  const [analysisResult, setAnalysisResult] = React.useState<AtsAnalysisResult | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setSimulationComplete(false)
      setAnalysisResult(null)
      setError(null)
    }
  }

  const handleSimulate = async () => {
    if (!file) return

    setIsParsing(true)
    setError(null)

    try {
      const parsed = await parseFile(file)

      if (!parsed.text || parsed.text.trim().length === 0) {
        setError('Could not extract text from this file. It may be image-based or corrupted.')
        setIsParsing(false)
        return
      }

      const result = analyzeResume(parsed)
      setAnalysisResult(result)
      setSimulationComplete(true)
      setActiveTab('parsed')
    } catch (err) {
      console.error('Analysis error:', err)
      setError('Failed to analyze the file. Please try a different file.')
    } finally {
      setIsParsing(false)
    }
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
            <AlertCircle className="mr-2 h-4 w-4" />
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
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                  id="resume-upload"
                />
                <label htmlFor="resume-upload" className="cursor-pointer inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors border border-gray-200 bg-white text-black hover:bg-gray-100 rounded-full px-5 py-2.5 text-base h-10">
                  <Upload className="mr-2 h-4 w-4" />
                  Choose File
                </label>
                <p className="mt-4 text-xs text-gray-400">
                  Supports PDF, DOCX, TXT (Max 5MB)
                </p>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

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
                  <Button onClick={handleSimulate} disabled={isParsing}>
                    {isParsing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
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
                  <h3 className="font-medium">Real Analysis</h3>
                  <p className="text-sm text-gray-500">Genuine ATS compatibility scoring</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="parsed" className="mt-6">
          {simulationComplete && analysisResult ? (
            <ParsedOutput result={analysisResult} />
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
          {simulationComplete && analysisResult ? (
            <AtsReport result={analysisResult} />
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
          {simulationComplete && analysisResult ? (
            <FormatChecker result={analysisResult} />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="h-12 w-12 text-gray-300 mb-4" />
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
