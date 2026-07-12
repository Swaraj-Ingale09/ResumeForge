'use client'

import * as React from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { ToastContainer } from '@/components/ui/toast'

export function Providers({ children }: { children: React.ReactNode }) {
  const { initialize } = useAuthStore()

  React.useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <>
      {children}
      <ToastContainer />
    </>
  )
}
