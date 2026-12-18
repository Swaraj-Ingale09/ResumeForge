'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { ChevronDown, Check } from 'lucide-react'

interface SelectContextValue {
  value: string
  onValueChange: (value: string) => void
  open: boolean
  setOpen: (open: boolean) => void
  focusedIndex: number
  setFocusedIndex: React.Dispatch<React.SetStateAction<number>>
  itemRefs: React.MutableRefObject<Map<string, HTMLDivElement>>
}

const SelectContext = React.createContext<SelectContextValue | undefined>(undefined)

function useSelect() {
  const context = React.useContext(SelectContext)
  if (!context) throw new Error('Select components must be used within a Select provider')
  return context
}

interface SelectProps {
  value?: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
}

function Select({ value = '', onValueChange, children }: SelectProps) {
  const [internalValue, setInternalValue] = React.useState(value)
  const [open, setOpen] = React.useState(false)
  const [focusedIndex, setFocusedIndex] = React.useState(-1)
  const itemRefs = React.useRef<Map<string, HTMLDivElement>>(new Map())
  const currentValue = value || internalValue
  const handleValueChange = onValueChange || setInternalValue

  return (
    <SelectContext.Provider value={{ value: currentValue, onValueChange: handleValueChange, open, setOpen, focusedIndex, setFocusedIndex, itemRefs }}>
      <div className="relative">
        {children}
      </div>
    </SelectContext.Provider>
  )
}

interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

function SelectTrigger({ className, children, ...props }: SelectTriggerProps) {
  const { open, setOpen } = useSelect()

  return (
    <button
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={open}
      className={cn(
        'flex h-10 w-full items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      onClick={() => setOpen(!open)}
      {...props}
    >
      {children}
      <ChevronDown className={cn('h-4 w-4 opacity-50 transition-transform', open && 'rotate-180')} />
    </button>
  )
}

function SelectValue({ placeholder }: { placeholder?: string }) {
  const { value } = useSelect()
  return <span className={cn(!value && 'text-muted-foreground')}>{value || placeholder}</span>
}

interface SelectContentProps extends React.HTMLAttributes<HTMLDivElement> {}

function SelectContent({ className, children, ...props }: SelectContentProps) {
  const { open, setOpen, focusedIndex, setFocusedIndex, itemRefs } = useSelect()

  React.useEffect(() => {
    if (open) {
      const handleClickOutside = () => setOpen(false)
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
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

  if (!open) return null

  return (
    <div
      role="listbox"
      className={cn(
        'absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-border bg-popover py-1 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95 duration-200',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

function SelectItem({ className, value: itemValue, children, ...props }: SelectItemProps) {
  const { value, onValueChange, setOpen, focusedIndex, setFocusedIndex, itemRefs } = useSelect()
  const isSelected = value === itemValue

  React.useEffect(() => {
    if (focusedIndex >= 0) {
      const item = itemRefs.current.get(itemValue)
      item?.scrollIntoView({ block: 'nearest' })
    }
  }, [focusedIndex, itemValue, itemRefs])

  return (
    <div
      ref={(el) => {
        if (el) itemRefs.current.set(itemValue, el)
      }}
      role="option"
      aria-selected={isSelected}
      tabIndex={-1}
      className={cn(
        'relative flex cursor-pointer select-none items-center rounded-md px-3 py-2 text-base text-foreground hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
        isSelected && 'bg-accent text-accent-foreground font-medium',
        className
      )}
      onClick={() => {
        onValueChange(itemValue)
        setOpen(false)
      }}
      onMouseEnter={() => {
        const index = Array.from(itemRefs.current.keys()).indexOf(itemValue)
        setFocusedIndex(index)
      }}
      {...props}
    >
      <span className="mr-2">{isSelected && <Check className="h-4 w-4" />}</span>
      {children}
    </div>
  )
}

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem }
