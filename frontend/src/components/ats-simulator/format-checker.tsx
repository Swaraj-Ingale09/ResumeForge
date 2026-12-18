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
  FileText,
  Link,
  List,
  Calendar,
  Hash,
  Globe,
} from 'lucide-react'
import type { AtsAnalysisResult, FormatCheck as FormatCheckType } from '@/lib/ats-simulator-engine'

interface FormatCheckerProps {
  result: AtsAnalysisResult
  className?: string
}

const checkIcons: Record<string, React.ElementType> = {
  'file-size': FileText,
  'length': Hash,
  'contact': Link,
  'encoding': Globe,
  'dates': Calendar,
  'sections': Layout,
  'urls': Link,
  'bullets': List,
}

export function FormatChecker({ result, className }: FormatCheckerProps) {
  const checks = result.formatChecks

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
            {checks.map((check) => {
              const IconComponent = checkIcons[check.id] || FileWarning
              return (
                <div
                  key={check.id}
                  className={cn(
                    'rounded-lg border p-4 transition-all',
                    getStatusColor(check.status)
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm">
                      <IconComponent className="h-5 w-5 text-gray-700" />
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
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
