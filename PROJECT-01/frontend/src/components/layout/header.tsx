'use client'

import * as React from 'react'
import Link from 'next/link'
import { useAuthStore } from '@/stores/auth-store'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { LogOut, Settings, User, Bell, Search, Command } from 'lucide-react'
import { motion } from 'framer-motion'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export function Header() {
  const { user, signOut } = useAuthStore()
  const [searchOpen, setSearchOpen] = React.useState(false)

  return (
    <motion.header
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.33, 1, 0.68, 1] }}
      className="sticky top-0 z-30 flex h-14 items-center border-b border-border/30 glass-strong"
    >
      <div className="flex flex-1 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="hidden sm:block">
            <p className="text-xs text-muted-foreground">{getGreeting()}, <span className="font-medium text-foreground">{user?.full_name?.split(' ')[0] || 'there'}</span></p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <motion.div
            layout
            className="relative"
            animate={{ width: searchOpen ? 280 : 'auto' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {searchOpen ? (
              <div className="flex items-center gap-2 rounded-xl border border-border/50 bg-background px-3 h-9">
                <Search className="h-3.5 w-3.5 text-muted-foreground" />
                <input
                  autoFocus
                  onBlur={() => setSearchOpen(false)}
                  placeholder="Search..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <kbd className="flex h-5 items-center gap-0.5 rounded-md border border-border/40 bg-muted px-1.5 text-[10px] font-medium text-muted-foreground">
                  ESC
                </kbd>
              </div>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="flex h-9 items-center gap-2 rounded-xl border border-border/40 bg-muted/30 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted/50 hover:border-border/60"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Search...</span>
                <kbd className="hidden sm:inline-flex h-5 items-center gap-0.5 rounded-md border border-border/40 bg-background px-1.5 text-[10px] font-medium text-muted-foreground">
                  <Command className="h-2.5 w-2.5" />K
                </kbd>
              </button>
            )}
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button variant="ghost" size="icon" className="relative h-9 w-9">
              <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 5 }}>
                <Bell className="h-4 w-4" />
              </motion.div>
              <motion.span
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-magenta"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </Button>
          </motion.div>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Avatar src={user.avatar_url} alt={user.full_name} size="sm" />
                </motion.div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-xl">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="font-medium text-sm">{user.full_name || 'User'}</span>
                    <span className="text-xs text-muted-foreground">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <Link href="/settings">
                  <DropdownMenuItem className="rounded-lg"><User className="mr-2 h-4 w-4" />Profile</DropdownMenuItem>
                </Link>
                <Link href="/settings">
                  <DropdownMenuItem className="rounded-lg"><Settings className="mr-2 h-4 w-4" />Settings</DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive onClick={() => signOut()} className="rounded-lg">
                  <LogOut className="mr-2 h-4 w-4" />Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </motion.header>
  )
}
