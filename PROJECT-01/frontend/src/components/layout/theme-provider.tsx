'use client'

import * as React from 'react'
import { useUIStore } from '@/stores/ui-store'

type Theme = 'light' | 'dark' | 'system'

const ThemeContext = React.createContext<{
  theme: Theme
  setTheme: (theme: Theme) => void
  resolvedTheme: 'light' | 'dark'
}>({
  theme: 'system',
  setTheme: () => {},
  resolvedTheme: 'light',
})

export function useTheme() {
  return React.useContext(ThemeContext)
}

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme: storedTheme, setTheme: setStoredTheme } = useUIStore()
  const [resolvedTheme, setResolvedTheme] = React.useState<'light' | 'dark'>('light')
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('resumeforge-theme') as Theme | null
    if (saved) {
      setStoredTheme(saved)
    }
  }, [setStoredTheme])

  React.useEffect(() => {
    if (!mounted) return

    const resolved = storedTheme === 'system' ? getSystemTheme() : storedTheme
    setResolvedTheme(resolved)

    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(resolved)
    root.style.setProperty('color-scheme', resolved)

    localStorage.setItem('resumeforge-theme', storedTheme)
  }, [storedTheme, mounted])

  React.useEffect(() => {
    if (!mounted || storedTheme !== 'system') return

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      const resolved = mq.matches ? 'dark' : 'light'
      setResolvedTheme(resolved)
      const root = document.documentElement
      root.classList.remove('light', 'dark')
      root.classList.add(resolved)
      root.style.setProperty('color-scheme', resolved)
    }

    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [storedTheme, mounted])

  const setTheme = React.useCallback((theme: Theme) => {
    setStoredTheme(theme)
  }, [setStoredTheme])

  if (!mounted) {
    return <>{children}</>
  }

  return (
    <ThemeContext.Provider value={{ theme: storedTheme, setTheme, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
