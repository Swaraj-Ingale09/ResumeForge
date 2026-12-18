'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface ResizablePanelProps {
  defaultWidth: number
  minWidth?: number
  maxWidth?: number
  direction?: 'horizontal' | 'vertical'
  className?: string
  children: React.ReactNode
  onWidthChange?: (width: number) => void
}

export function ResizablePanel({
  defaultWidth,
  minWidth = 200,
  maxWidth = 800,
  direction = 'horizontal',
  className,
  children,
  onWidthChange,
}: ResizablePanelProps) {
  const [width, setWidth] = React.useState(defaultWidth)
  const [isDragging, setIsDragging] = React.useState(false)
  const panelRef = React.useRef<HTMLDivElement>(null)

  const handleMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      setIsDragging(true)

      const startPos = direction === 'horizontal' ? e.clientX : e.clientY
      const startWidth = width

      const handleMouseMove = (e: MouseEvent) => {
        const delta = direction === 'horizontal' ? e.clientX - startPos : e.clientY - startPos
        const newWidth = Math.min(maxWidth, Math.max(minWidth, startWidth + delta))
        setWidth(newWidth)
        onWidthChange?.(newWidth)
      }

      const handleMouseUp = () => {
        setIsDragging(false)
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
        document.body.style.cursor = ''
        document.body.style.userSelect = ''
      }

      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize'
      document.body.style.userSelect = 'none'
    },
    [width, minWidth, maxWidth, direction, onWidthChange]
  )

  return (
    <div ref={panelRef} className={cn('relative flex', className)} style={{ width }}>
      <div className="flex-1 overflow-hidden">{children}</div>
      <div
        onMouseDown={handleMouseDown}
        className={cn(
          'group shrink-0 bg-muted transition-colors hover:bg-muted/80',
          isDragging ? 'bg-primary/20' : '',
          direction === 'horizontal'
            ? 'w-1.5 cursor-col-resize'
            : 'h-1.5 cursor-row-resize'
        )}
      >
        <div
          className={cn(
            'absolute top-1/2 -translate-y-1/2 rounded-full bg-muted-foreground/40 transition-colors group-hover:bg-muted-foreground/60',
            isDragging && 'bg-primary',
            direction === 'horizontal'
              ? 'left-1/2 -translate-x-1/2 h-8 w-1'
              : 'left-1/2 -translate-x-1/2 w-8 h-1'
          )}
        />
      </div>
    </div>
  )
}
