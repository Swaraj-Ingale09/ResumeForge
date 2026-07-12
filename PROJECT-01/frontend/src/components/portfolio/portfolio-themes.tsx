'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check } from 'lucide-react'

interface PortfolioThemesProps {
  selected: string
  onSelect: (theme: string) => void
}

const themes = [
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean, elegant design with focus on content',
    colors: ['bg-white', 'bg-gray-100', 'bg-black'],
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Bold, vibrant design for creative professionals',
    colors: ['bg-purple-500', 'bg-pink-500', 'bg-gradient-to-r from-purple-500 to-pink-500'],
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Corporate-ready design for business contexts',
    colors: ['bg-blue-600', 'bg-gray-50', 'bg-white'],
  },
  {
    id: 'dark',
    name: 'Dark',
    description: 'Sleek dark theme for modern aesthetics',
    colors: ['bg-gray-900', 'bg-gray-800', 'bg-white'],
  },
]

export function PortfolioThemes({ selected, onSelect }: PortfolioThemesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Choose Theme</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {themes.map((theme) => (
          <button
            key={theme.id}
            className={`w-full rounded-lg border p-4 text-left transition-all ${
              selected === theme.id
                ? 'border-black ring-2 ring-black ring-offset-2'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => onSelect(theme.id)}
          >
            <div className="flex items-start gap-4">
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-gray-200">
                <div className="absolute inset-0 flex flex-col">
                  <div className={`h-2 ${theme.colors[0]}`} />
                  <div className="flex-1 bg-white p-1">
                    <div className="mb-0.5 h-1 w-6 rounded bg-gray-200" />
                    <div className="h-1 w-4 rounded bg-gray-100" />
                  </div>
                </div>
                {selected === theme.id && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <Check className="h-5 w-5 text-white" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold">{theme.name}</h3>
                  {selected === theme.id && <Badge variant="default" className="text-xs">Selected</Badge>}
                </div>
                <p className="mt-1 text-sm text-gray-500">{theme.description}</p>
                <div className="mt-2 flex gap-1">
                  {theme.colors.map((color, i) => (
                    <div key={i} className={`h-4 w-4 rounded-full ${color} border border-gray-200`} />
                  ))}
                </div>
              </div>
            </div>
          </button>
        ))}
      </CardContent>
    </Card>
  )
}
