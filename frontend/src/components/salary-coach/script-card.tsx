'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  FileText, Copy, Check, MessageSquare, Shield, Megaphone, Handshake
} from 'lucide-react'

interface Script {
  id: string
  script_type: string
  content: string
  confidence_score: number
  created_at: string
}

const SCRIPT_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  opening: {
    label: 'Opening Pitch',
    icon: <Megaphone className="h-4 w-4" />,
    color: 'bg-blue-100 text-blue-800',
  },
  counter: {
    label: 'Counter Offer',
    icon: <Handshake className="h-4 w-4" />,
    color: 'bg-purple-100 text-purple-800',
  },
  closing: {
    label: 'Closing',
    icon: <Check className="h-4 w-4" />,
    color: 'bg-green-100 text-green-800',
  },
  objection_handling: {
    label: 'Objection Handling',
    icon: <Shield className="h-4 w-4" />,
    color: 'bg-orange-100 text-orange-800',
  },
}

export function ScriptCard({ script }: { script: Script }) {
  const [copied, setCopied] = React.useState(false)
  const meta = SCRIPT_META[script.script_type] || {
    label: script.script_type,
    icon: <FileText className="h-4 w-4" />,
    color: 'bg-gray-100 text-gray-800',
  }

  const copyToClipboard = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(script.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }, [script.content])

  const confidencePercent = Math.round(script.confidence_score * 100)

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Badge className={meta.color} variant="secondary">
              {meta.icon}
              <span className="ml-1">{meta.label}</span>
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {confidencePercent}% confidence
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={copyToClipboard}
              className="h-7 w-7 p-0"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-green-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
          {script.content}
        </div>
      </CardContent>
    </Card>
  )
}
