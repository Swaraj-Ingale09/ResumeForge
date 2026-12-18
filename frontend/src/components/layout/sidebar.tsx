'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { ROUTES } from '@/lib/constants'
import { useUIStore } from '@/stores/ui-store'
import {
  LayoutDashboard,
  FileText,
  Search,
  Briefcase,
  Globe,
  Settings,
  Menu,
  X,
  GitBranch,
  Target,
  Sparkles,
  ChevronLeft,
  LogOut,
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'

const navigation = [
  { name: 'Dashboard', href: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { name: 'Resume Builder', href: ROUTES.RESUME_BUILDER, icon: FileText },
  { name: 'Resume Analysis', href: ROUTES.RESUME_ANALYZE, icon: Search },
  { name: 'GitHub Intelligence', href: ROUTES.GITHUB, icon: GitBranch },
  { name: 'Skill Gap', href: ROUTES.SKILL_GAP, icon: Target },
  { name: 'Job Tracker', href: ROUTES.JOBS, icon: Briefcase },
  { name: 'Portfolio', href: ROUTES.PORTFOLIO, icon: Globe },
  { name: 'Settings', href: ROUTES.SETTINGS, icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarOpen, setSidebarOpen } = useUIStore()
  const { signOut } = useAuthStore()

  return (
    <>
      {/* Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden animate-in fade-in duration-200"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile toggle */}
      <button
        className={cn(
          'fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl glass shadow-lg transition-all duration-300 lg:hidden',
          sidebarOpen ? 'left-[17rem]' : 'left-4'
        )}
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
      >
        {sidebarOpen ? (
          <X className="h-5 w-5 transition-transform duration-200" />
        ) : (
          <Menu className="h-5 w-5 transition-transform duration-200" />
        )}
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-full w-64 border-r border-border/20 glass-strong transition-transform duration-300 ease-[cubic-bezier(0.33,1,0.68,1)]',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-border/20 px-5">
            <Link href={ROUTES.HOME} className="flex items-center gap-2.5 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-lg shadow-accent-magenta/15 transition-transform duration-500 group-hover:rotate-180 group-hover:scale-110">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-semibold tracking-tight font-[family-name:var(--font-display)]">
                Resume<span className="text-gradient">Forge</span>
              </span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors lg:hidden">
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 space-y-0.5 px-3 py-4">
            {navigation.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300',
                    isActive ? 'bg-foreground text-background shadow-md' : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                  )}
                >
                  {isActive && (
                    <div className="absolute inset-0 rounded-xl bg-foreground shadow-md" />
                  )}
                  <item.icon className="relative z-10 h-4.5 w-4.5" />
                  <span className="relative z-10">{item.name}</span>
                  {isActive && (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-1 rounded-full bg-accent-magenta" />
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="border-t border-border/20 p-3">
            <button onClick={() => signOut()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all duration-300 hover:bg-muted/40 hover:text-foreground">
              <LogOut className="h-4.5 w-4.5" />
              <span>Sign out</span>
            </button>
            <div className="mt-2 rounded-xl bg-muted/20 px-3 py-2">
              <p className="text-[11px] text-muted-foreground text-center font-medium">ResumeForge v0.1.0</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
