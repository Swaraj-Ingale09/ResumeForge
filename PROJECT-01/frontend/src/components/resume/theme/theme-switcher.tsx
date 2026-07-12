'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Palette, Type, Maximize, Space } from 'lucide-react'
import { cn } from '@/lib/utils'

const COLOR_PALETTE = [
  { name: 'Black', value: '#000000' },
  { name: 'Navy', value: '#1a365d' },
  { name: 'Slate', value: '#374151' },
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Purple', value: '#7c3aed' },
  { name: 'Emerald', value: '#059669' },
  { name: 'Blue', value: '#2563eb' },
  { name: 'Red', value: '#dc2626' },
  { name: 'Orange', value: '#ea580c' },
  { name: 'Teal', value: '#0d9488' },
]

const FONT_FAMILIES = [
  { name: 'Inter', value: 'Inter, sans-serif' },
  { name: 'Georgia', value: 'Georgia, serif' },
  { name: 'Garamond', value: 'Garamond, serif' },
  { name: 'Arial', value: 'Arial, sans-serif' },
  { name: 'Calibri', value: 'Calibri, sans-serif' },
  { name: 'Times', value: '"Times New Roman", serif' },
  { name: 'Helvetica', value: 'Helvetica, sans-serif' },
  { name: 'Roboto', value: 'Roboto, sans-serif' },
]

export function ThemeSwitcher() {
  const { theme, setTheme } = useResumeStore()

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette className="h-4 w-4" />
            Color Palette
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {COLOR_PALETTE.map((color) => (
              <button
                key={color.value}
                onClick={() => setTheme({ primaryColor: color.value })}
                className={cn(
                  'group relative h-10 w-10 rounded-full transition-transform hover:scale-110',
                  theme.primaryColor === color.value && 'ring-2 ring-offset-2 ring-black'
                )}
                style={{ backgroundColor: color.value }}
                title={color.name}
              >
                {theme.primaryColor === color.value && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-3 w-3 rounded-full bg-white" />
                  </div>
                )}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-400">
            Selected: {COLOR_PALETTE.find((c) => c.value === theme.primaryColor)?.name || 'Custom'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Type className="h-4 w-4" />
            Font Family
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {FONT_FAMILIES.map((font) => (
              <button
                key={font.value}
                onClick={() => setTheme({ fontFamily: font.value })}
                className={cn(
                  'rounded-lg border px-3 py-2 text-left text-sm transition-colors',
                  theme.fontFamily === font.value
                    ? 'border-black bg-black text-white'
                    : 'border-gray-200 hover:border-gray-400'
                )}
                style={{ fontFamily: font.value }}
              >
                {font.name}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Maximize className="h-4 w-4" />
            Font Size
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Small</span>
            <Badge variant="secondary">{theme.fontSize}px</Badge>
            <span className="text-sm text-gray-500">Large</span>
          </div>
          <Slider
            value={[theme.fontSize]}
            onValueChange={([val]) => setTheme({ fontSize: val })}
            min={10}
            max={18}
            step={1}
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>10px</span>
            <span>14px</span>
            <span>18px</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Space className="h-4 w-4" />
            Spacing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Compact</span>
            <Badge variant="secondary">{theme.spacing}px</Badge>
            <span className="text-sm text-gray-500">Spacious</span>
          </div>
          <Slider
            value={[theme.spacing]}
            onValueChange={([val]) => setTheme({ spacing: val })}
            min={2}
            max={8}
            step={1}
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>2px</span>
            <span>5px</span>
            <span>8px</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
