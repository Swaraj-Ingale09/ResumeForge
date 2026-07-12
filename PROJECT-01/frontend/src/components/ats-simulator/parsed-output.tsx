'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Wrench,
  FileText,
  BarChart3,
} from 'lucide-react'
import type { AtsAnalysisResult, ParsedSection } from '@/lib/ats-simulator-engine'

interface ParsedOutputProps {
  result: AtsAnalysisResult
  className?: string
}

const sectionIcons: Record<string, React.ElementType> = {
  User, Mail, Phone, MapPin, Briefcase, GraduationCap, Wrench, FileText, BarChart3,
}

export function ParsedOutput({ result, className }: ParsedOutputProps) {
  const [expandedSection, setExpandedSection] = React.useState<string | null>('Contact Information')

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'detected':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case 'partial':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'missing':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'detected':
        return 'bg-green-50 border-green-200'
      case 'partial':
        return 'bg-yellow-50 border-yellow-200'
      case 'missing':
        return 'bg-red-50 border-red-200'
      default:
        return ''
    }
  }

  const totalFields = result.parsedSections.reduce((acc, s) => acc + s.fields.length, 0)
  const detectedFields = result.parsedSections.reduce(
    (acc, s) => acc + s.fields.filter((f) => f.status === 'detected').length,
    0
  )

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>ATS Parsed Output</span>
            <Badge variant="success">
              {detectedFields}/{totalFields} fields detected
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {result.parsedSections.map((section) => {
            const IconComponent = sectionIcons[section.icon] || FileText
            return (
              <div
                key={section.name}
                className="rounded-lg border overflow-hidden"
              >
                <button
                  onClick={() =>
                    setExpandedSection(
                      expandedSection === section.name ? null : section.name
                    )
                  }
                  className="flex w-full items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <IconComponent className="h-5 w-5 text-gray-600" />
                    <span className="font-medium">{section.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {section.fields.filter((f) => f.status === 'detected').length}/
                      {section.fields.length}
                    </Badge>
                  </div>
                  <svg
                    className={cn(
                      'h-5 w-5 text-gray-400 transition-transform',
                      expandedSection === section.name && 'rotate-180'
                    )}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {expandedSection === section.name && (
                  <div className="border-t p-4 space-y-3">
                    {section.fields.map((field, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          'flex items-center justify-between rounded-lg border p-3',
                          getStatusColor(field.status)
                        )}
                      >
                        <div className="flex items-center gap-3">
                          {getStatusIcon(field.status)}
                          <div>
                            <p className="text-sm font-medium">{field.label}</p>
                            <p className={cn(
                              'text-sm',
                              field.status === 'missing' ? 'text-red-500 italic' : 'text-gray-600'
                            )}>
                              {field.status === 'missing' ? 'Not detected' : field.value}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={field.confidence >= 80 ? 'success' : field.confidence >= 50 ? 'warning' : field.confidence > 0 ? 'destructive' : 'secondary'}>
                            {field.confidence > 0 ? `${field.confidence}%` : 'N/A'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
