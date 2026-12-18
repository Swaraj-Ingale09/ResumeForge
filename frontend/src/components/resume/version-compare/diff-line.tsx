'use client'

import * as React from 'react'
import type { DiffLine } from '@/lib/version-diff'
import { cn } from '@/lib/utils'

interface DiffLineRendererProps {
  lines: DiffLine[]
  side: 'left' | 'right'
}

export function DiffLineRenderer({ lines, side }: DiffLineRendererProps) {
  return (
    <div className="font-mono text-xs leading-relaxed">
      {lines.map((line, i) => {
        if (line.type === 'unchanged') {
          if (side === 'left') {
            return (
              <div key={i} className="flex">
                <span className="w-6 shrink-0 select-none text-right text-gray-300 pr-2">{' '}</span>
                <span className="flex-1 whitespace-pre-wrap px-2 py-0.5 text-gray-600">{line.value}</span>
              </div>
            )
          }
          return null
        }

        if (line.type === 'removed' && side === 'left') {
          return (
            <div key={i} className="flex bg-red-50">
              <span className="w-6 shrink-0 select-none text-right text-red-300 pr-2">-</span>
              <span className="flex-1 whitespace-pre-wrap px-2 py-0.5 text-red-700 line-through">{line.value}</span>
            </div>
          )
        }

        if (line.type === 'added' && side === 'right') {
          return (
            <div key={i} className="flex bg-green-50">
              <span className="w-6 shrink-0 select-none text-right text-green-300 pr-2">+</span>
              <span className="flex-1 whitespace-pre-wrap px-2 py-0.5 text-green-700">{line.value}</span>
            </div>
          )
        }

        return null
      })}
    </div>
  )
}
