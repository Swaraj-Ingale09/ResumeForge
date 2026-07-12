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
} from 'lucide-react'

interface ParsedField {
  label: string
  value: string
  confidence: number
  status: 'detected' | 'partial' | 'missing'
}

interface ParsedSection {
  name: string
  fields: ParsedField[]
  icon: React.ElementType
}

interface ParsedOutputProps {
  className?: string
}

const defaultParsedSections: ParsedSection[] = [
  {
    name: 'Contact Information',
    icon: User,
    fields: [
      { label: 'Full Name', value: 'John Doe', confidence: 98, status: 'detected' },
      { label: 'Email', value: 'john.doe@email.com', confidence: 95, status: 'detected' },
      { label: 'Phone', value: '+1 (555) 123-4567', confidence: 92, status: 'detected' },
      { label: 'Location', value: 'San Francisco, CA', confidence: 88, status: 'detected' },
      { label: 'LinkedIn', value: 'linkedin.com/in/johndoe', confidence: 85, status: 'detected' },
      { label: 'Portfolio', value: '', confidence: 0, status: 'missing' },
    ],
  },
  {
    name: 'Experience',
    icon: Briefcase,
    fields: [
      { label: 'Job Title', value: 'Senior Software Engineer', confidence: 96, status: 'detected' },
      { label: 'Company', value: 'TechCorp Inc.', confidence: 94, status: 'detected' },
      { label: 'Duration', value: 'Jan 2020 - Present', confidence: 90, status: 'detected' },
      { label: 'Description', value: 'Led team of 5 engineers...', confidence: 85, status: 'detected' },
      { label: 'Bullet Points', value: '4 bullet points detected', confidence: 80, status: 'partial' },
    ],
  },
  {
    name: 'Education',
    icon: GraduationCap,
    fields: [
      { label: 'Degree', value: 'Bachelor of Science in CS', confidence: 97, status: 'detected' },
      { label: 'University', value: 'Stanford University', confidence: 95, status: 'detected' },
      { label: 'Graduation Year', value: '2018', confidence: 88, status: 'detected' },
      { label: 'GPA', value: '3.8', confidence: 75, status: 'partial' },
    ],
  },
  {
    name: 'Skills',
    icon: Wrench,
    fields: [
      { label: 'Technical Skills', value: 'React, Node.js, TypeScript...', confidence: 82, status: 'partial' },
      { label: 'Soft Skills', value: '', confidence: 0, status: 'missing' },
      { label: 'Certifications', value: 'AWS Certified', confidence: 90, status: 'detected' },
    ],
  },
  {
    name: 'Raw Text Extraction',
    icon: FileText,
    fields: [
      { label: 'Total Characters', value: '2,847', confidence: 100, status: 'detected' },
      { label: 'Word Count', value: '456', confidence: 100, status: 'detected' },
      { label: 'Sections Detected', value: '5 of 6', confidence: 83, status: 'partial' },
    ],
  },
]

export function ParsedOutput({ className }: ParsedOutputProps) {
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

  const totalFields = defaultParsedSections.reduce((acc, s) => acc + s.fields.length, 0)
  const detectedFields = defaultParsedSections.reduce(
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
          {defaultParsedSections.map((section) => (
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
                  <section.icon className="h-5 w-5 text-gray-600" />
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
                        <Badge variant={field.confidence >= 80 ? 'success' : field.confidence >= 50 ? 'warning' : 'destructive'}>
                          {field.confidence}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
