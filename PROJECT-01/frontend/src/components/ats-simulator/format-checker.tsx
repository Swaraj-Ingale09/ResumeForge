'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Table,
  Image,
  Type,
  Layout,
  Columns,
  Binary,
  FileWarning,
} from 'lucide-react'

interface FormatCheck {
  id: string
  name: string
  description: string
  status: 'pass' | 'warning' | 'fail'
  icon: React.ElementType
  details: string
}

interface FormatCheckerProps {
  className?: string
}

const defaultChecks: FormatCheck[] = [
  {
    id: 'tables',
    name: 'Table Usage',
    description: 'Detects if tables are used for layout',
    status: 'warning',
    icon: Table,
    details: '1 table detected. Tables can confuse ATS parsing. Use columns or simple text instead.',
  },
  {
    id: 'images',
    name: 'Image/Icon Detection',
    description: 'Checks for images, icons, or graphics',
    status: 'fail',
    icon: Image,
    details: '3 images detected. ATS cannot read images. Replace with text descriptions.',
  },
  {
    id: 'fonts',
    name: 'Font Compatibility',
    description: 'Analyzes font usage and compatibility',
    status: 'pass',
    icon: Type,
    details: 'Standard fonts detected (Arial, Calibri). Good compatibility.',
  },
  {
    id: 'headers',
    name: 'Header Hierarchy',
    description: 'Checks proper heading structure',
    status: 'pass',
    icon: Layout,
    details: 'Clear section headers detected: H1 for name, H2 for sections.',
  },
  {
    id: 'columns',
    name: 'Column Layout',
    description: 'Detects multi-column layouts',
    status: 'warning',
    icon: Columns,
    details: '2-column layout detected. Some ATS may read columns in wrong order.',
  },
  {
    id: 'binary',
    name: 'Binary Content',
    description: 'Checks for embedded binary objects',
    status: 'fail',
    icon: Binary,
    details: '1 embedded object found. Remove all embedded content for better parsing.',
  },
]

export function FormatChecker({ className }: FormatCheckerProps) {
  const [checks, setChecks] = React.useState(defaultChecks)

  const passCount = checks.filter((c) => c.status === 'pass').length
  const warningCount = checks.filter((c) => c.status === 'warning').length
  const failCount = checks.filter((c) => c.status === 'fail').length

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      case 'fail':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass':
        return 'bg-green-50 border-green-200'
      case 'warning':
        return 'bg-yellow-50 border-yellow-200'
      case 'fail':
        return 'bg-red-50 border-red-200'
      default:
        return ''
    }
  }

  return (
    <div className={cn('space-y-6', className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileWarning className="h-5 w-5" />
              Format Compatibility Check
            </span>
            <div className="flex gap-2">
              <Badge variant="success">{passCount} Passed</Badge>
              <Badge variant="warning">{warningCount} Warnings</Badge>
              <Badge variant="destructive">{failCount} Failed</Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {checks.map((check) => (
              <div
                key={check.id}
                className={cn(
                  'rounded-lg border p-4 transition-all',
                  getStatusColor(check.status)
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm">
                    <check.icon className="h-5 w-5 text-gray-700" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(check.status)}
                        <h3 className="font-medium">{check.name}</h3>
                      </div>
                      <Badge variant={check.status === 'pass' ? 'success' : check.status === 'warning' ? 'warning' : 'destructive'}>
                        {check.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-gray-600">{check.description}</p>
                    <p className="mt-2 text-sm">{check.details}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
