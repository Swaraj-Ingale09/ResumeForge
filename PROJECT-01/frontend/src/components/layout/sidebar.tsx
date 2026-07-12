'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { ROUTES } from '@/lib/constants'
import { useUIStore } from '@/stores/ui-store'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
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
    <LayoutGroup>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <button
        className={cn(
          'fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl glass shadow-lg transition-all duration-300 lg:hidden',
          sidebarOpen ? 'left-[17rem]' : 'left-4'
        )}
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <AnimatePresence mode="wait">
          {sidebarOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <X className="h-5 w-5" />
            </motion.div>
          ) : (
            <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <Menu className="h-5 w-5" />
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      <motion.aside
        initial={false}
        animate={{ x: sidebarOpen ? 0 : -256 }}
        transition={{ duration: 0.3, ease: [0.33, 1, 0.68, 1] }}
        className={cn(
          'fixed left-0 top-0 z-40 h-full w-64 border-r border-border/20 glass-strong transition-colors',
          'lg:translate-x-0'
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-border/20 px-5">
            <Link href={ROUTES.HOME} className="flex items-center gap-2.5">
              <motion.div whileHover={{ rotate: 180, scale: 1.1 }} transition={{ duration: 0.5 }}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-lg shadow-accent-magenta/15">
                <Sparkles className="h-4 w-4 text-white" />
              </motion.div>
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
                  className={cn(
                    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300',
                    isActive ? 'bg-foreground text-background shadow-md' : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                  )}
                >
                  {isActive && (
                    <motion.div layoutId="sidebar-active" className="absolute inset-0 rounded-xl bg-foreground shadow-md" transition={{ duration: 0.3, ease: [0.33, 1, 0.68, 1] }} />
                  )}
                  <item.icon className="relative z-10 h-4.5 w-4.5" />
                  <span className="relative z-10">{item.name}</span>
                  {isActive && (
                    <motion.div initial={{ width: 0 }} animate={{ width: 4 }} className="absolute right-2 top-1/2 -translate-y-1/2 h-4 rounded-full bg-accent-magenta" />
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
      </motion.aside>
    </LayoutGroup>
  )
}
