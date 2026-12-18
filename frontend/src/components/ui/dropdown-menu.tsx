'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface DropdownMenuContextValue {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  focusedIndex: number
  setFocusedIndex: React.Dispatch<React.SetStateAction<number>>
  itemRefs: React.MutableRefObject<Map<number, HTMLDivElement>>
}

const DropdownMenuContext = React.createContext<DropdownMenuContextValue | undefined>(undefined)

function useDropdownMenu() {
  const context = React.useContext(DropdownMenuContext)
  if (!context) throw new Error('DropdownMenu components must be used within a DropdownMenu provider')
  return context
}

interface DropdownMenuProps {
  children: React.ReactNode
}

function DropdownMenu({ children }: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false)
  const [focusedIndex, setFocusedIndex] = React.useState(-1)
  const itemRefs = React.useRef<Map<number, HTMLDivElement>>(new Map())

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen, focusedIndex, setFocusedIndex, itemRefs }}>
      <div className="relative inline-block text-left">
        {children}
      </div>
    </DropdownMenuContext.Provider>
  )
}

interface DropdownMenuTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

function DropdownMenuTrigger({ className, children, ...props }: DropdownMenuTriggerProps) {
  const { open, setOpen } = useDropdownMenu()

  return (
    <button
      className={cn('outline-none', className)}
      onClick={() => setOpen(!open)}
      aria-haspopup="menu"
      aria-expanded={open}
      {...props}
    >
      {children}
    </button>
  )
}

interface DropdownMenuContentProps extends React.HTMLAttributes<HTMLDivElement> {
  align?: 'start' | 'center' | 'end'
}

function DropdownMenuContent({ className, align = 'end', children, ...props }: DropdownMenuContentProps) {
  const { open, setOpen, focusedIndex, setFocusedIndex, itemRefs } = useDropdownMenu()
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (open) {
      const handleClickOutside = (e: MouseEvent) => {
        if (ref.current && !ref.current.contains(e.target as Node)) {
          setOpen(false)
        }
      }
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open, setOpen])

  React.useEffect(() => {
    if (!open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      const items = Array.from(itemRefs.current.values())
      if (items.length === 0) return

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setFocusedIndex((prev) => (prev + 1) % items.length)
          break
        case 'ArrowUp':
          e.preventDefault()
          setFocusedIndex((prev) => (prev - 1 + items.length) % items.length)
          break
        case 'Home':
          e.preventDefault()
          setFocusedIndex(0)
          break
        case 'End':
          e.preventDefault()
          setFocusedIndex(items.length - 1)
          break
        case 'Escape':
          setOpen(false)
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, setOpen, focusedIndex, setFocusedIndex, itemRefs])

  React.useEffect(() => {
    if (focusedIndex >= 0) {
      const item = itemRefs.current.get(focusedIndex)
      item?.focus()
    }
  }, [focusedIndex, itemRefs])

  if (!open) return null

  return (
    <div
      ref={ref}
      role="menu"
      className={cn(
        'absolute z-50 mt-1 min-w-[8rem] overflow-hidden rounded-lg border border-border bg-popover py-1 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95 duration-200',
        align === 'end' && 'right-0',
        align === 'start' && 'left-0',
        align === 'center' && 'left-1/2 -translate-x-1/2',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

interface DropdownMenuItemProps extends React.HTMLAttributes<HTMLDivElement> {
  destructive?: boolean
}

function DropdownMenuItem({ className, destructive, children, ...props }: DropdownMenuItemProps) {
  const { setOpen, focusedIndex, setFocusedIndex, itemRefs } = useDropdownMenu()
  const itemIndex = React.useId()
  const numericIndex = React.useMemo(() => {
    const match = itemIndex.match(/\d+/)
    return match ? parseInt(match[0], 10) : 0
  }, [itemIndex])

  return (
    <div
      ref={(el) => {
        if (el) itemRefs.current.set(numericIndex, el)
      }}
      role="menuitem"
      tabIndex={-1}
      className={cn(
        'relative flex cursor-pointer select-none items-center rounded-md px-3 py-2 text-base outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
        destructive && 'text-destructive hover:bg-destructive/10 focus:bg-destructive/10',
        focusedIndex === numericIndex && 'bg-accent text-accent-foreground',
        className
      )}
      onClick={() => setOpen(false)}
      onMouseEnter={() => setFocusedIndex(numericIndex)}
      {...props}
    >
      {children}
    </div>
  )
}

function DropdownMenuSeparator({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('-mx-1 my-1 h-px bg-border', className)} role="separator" {...props} />
}

function DropdownMenuLabel({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-3 py-1.5 text-sm font-semibold', className)} {...props} />
}

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel }
