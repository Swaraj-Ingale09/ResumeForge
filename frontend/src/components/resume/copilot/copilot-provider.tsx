'use client'

import * as React from 'react'

interface CopilotTarget {
  id: string
  ref: React.RefObject<HTMLElement>
  onApply: (text: string) => void
  getText: () => string
}

interface CopilotContextValue {
  activeTarget: CopilotTarget | null
  registerTarget: (target: CopilotTarget) => void
  unregisterTarget: (id: string) => void
  setActiveTarget: (id: string | null) => void
}

const CopilotContext = React.createContext<CopilotContextValue | null>(null)

export function useCopilot() {
  const ctx = React.useContext(CopilotContext)
  if (!ctx) throw new Error('useCopilot must be used within CopilotProvider')
  return ctx
}

export function CopilotProvider({ children }: { children: React.ReactNode }) {
  const [targets, setTargets] = React.useState<Map<string, CopilotTarget>>(new Map())
  const [activeTargetId, setActiveTargetId] = React.useState<string | null>(null)

  const registerTarget = React.useCallback((target: CopilotTarget) => {
    setTargets((prev) => new Map(prev).set(target.id, target))
  }, [])

  const unregisterTarget = React.useCallback((id: string) => {
    setTargets((prev) => {
      const next = new Map(prev)
      next.delete(id)
      return next
    })
  }, [])

  const setActiveTarget = React.useCallback((id: string | null) => {
    setActiveTargetId(id)
  }, [])

  const activeTarget = activeTargetId ? targets.get(activeTargetId) ?? null : null

  return (
    <CopilotContext.Provider value={{ activeTarget, registerTarget, unregisterTarget, setActiveTarget }}>
      {children}
    </CopilotContext.Provider>
  )
}
