'use client'

import * as React from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { useUIStore } from '@/stores/ui-store'
import { cn } from '@/lib/utils'
import { Sparkles } from 'lucide-react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, isLoading } = useAuthStore()
  const { sidebarOpen } = useUIStore()
  const isBuilder = pathname === '/resume/builder'

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push('/login')
  }, [isAuthenticated, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-20" />
        <div className="relative flex flex-col items-center gap-5 animate-fade-in">
          <div className="relative">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-xl shadow-accent-magenta/25 flex items-center justify-center animate-pulse-subtle">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <div className="absolute inset-0 rounded-2xl border-2 border-accent-magenta/30 animate-ping-slow" />
          </div>
          <div className="flex flex-col items-center gap-2 animate-fade-in-up">
            <p className="text-sm font-semibold text-foreground font-[family-name:var(--font-display)]">Loading ResumeForge</p>
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-1.5 w-1.5 rounded-full bg-accent-magenta animate-bounce-dot" style={{ animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className={cn('transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]', sidebarOpen ? 'lg:ml-64' : 'lg:ml-0')}>
        <Header />
        <main className={cn(isBuilder ? 'p-0' : 'p-4 sm:p-6')}>
          <div className="animate-page-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
