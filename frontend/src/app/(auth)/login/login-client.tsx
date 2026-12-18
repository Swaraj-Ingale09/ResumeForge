'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useUIStore } from '@/stores/ui-store'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { Sparkles, Loader2, ArrowRight, Mail, Lock } from 'lucide-react'

export default function LoginClient() {
  const router = useRouter()
  const { signIn, isAuthenticated } = useAuthStore()
  const { addToast } = useUIStore()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [isLoading, setIsLoading] = React.useState(false)
  const [focusedField, setFocusedField] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (isAuthenticated) router.push('/dashboard')
  }, [isAuthenticated, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await signIn(email, password)
      addToast({ title: 'Welcome back!', variant: 'success' })
      router.push('/dashboard')
    } catch (error) {
      addToast({
        title: 'Login failed',
        description: error instanceof Error ? error.message : 'Invalid credentials',
        variant: 'error',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative">
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="group relative glass-cinematic rounded-3xl p-8 sm:p-10 shadow-2xl shadow-black/[0.02] dark:shadow-black/[0.25] transition-all duration-700 hover:shadow-3xl">
          <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-r from-accent-magenta/20 via-block-lilac/20 to-block-lime/20 opacity-0 blur-sm transition-opacity duration-700 group-hover:opacity-100" />
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 h-40 w-40 rounded-full bg-accent-magenta/10 blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

          <div className="relative text-center">
            <Link href="/" className="mb-7 inline-flex items-center justify-center gap-2">
              <motion.div
                whileHover={{ rotate: 180, scale: 1.1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-xl shadow-accent-magenta/25"
              >
                <Sparkles className="h-6 w-6 text-white" />
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-accent-magenta to-block-lilac opacity-0 group-hover:opacity-40 blur-lg transition-opacity duration-500" />
              </motion.div>
            </Link>

            <h1 className="text-2xl font-bold tracking-tight font-[family-name:var(--font-display)]">Welcome back</h1>
            <p className="mt-2 text-sm text-muted-foreground">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="relative mt-8 space-y-4" suppressHydrationWarning>
            <motion.div className="space-y-1.5" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.5 }}>
              <label htmlFor="email" className="text-sm font-medium">Email</label>
              <div className="relative">
                <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-300 ${focusedField === 'email' ? 'text-accent-magenta' : 'text-muted-foreground/40'}`} />
                <Input
                  id="email" type="email" placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField(null)}
                  required
                  className="h-12 pl-10 rounded-xl transition-all duration-300 focus:shadow-lg focus:shadow-accent-magenta/10 border-border/50 focus:border-accent-magenta/30"
                />
              </div>
            </motion.div>

            <motion.div className="space-y-1.5" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.5 }}>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium">Password</label>
                <Link href="/password-reset" className="text-xs text-muted-foreground hover:text-accent-magenta transition-colors duration-300">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-300 ${focusedField === 'password' ? 'text-accent-magenta' : 'text-muted-foreground/40'}`} />
                <Input
                  id="password" type="password" placeholder="••••••••"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')} onBlur={() => setFocusedField(null)}
                  required
                  className="h-12 pl-10 rounded-xl transition-all duration-300 focus:shadow-lg focus:shadow-accent-magenta/10 border-border/50 focus:border-accent-magenta/30"
                />
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }}>
              <Button
                type="submit"
                className="relative w-full h-12 rounded-xl bg-foreground text-background hover:bg-foreground/90 gap-2 shadow-lg shadow-foreground/10 hover:shadow-xl hover:shadow-foreground/20 transition-all duration-500 font-semibold overflow-hidden group/btn"
                disabled={isLoading}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-accent-magenta/0 via-white/10 to-accent-magenta/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin relative" />
                ) : (
                  <>
                    <span className="relative">Sign in</span>
                    <ArrowRight className="h-4 w-4 relative" />
                  </>
                )}
              </Button>
            </motion.div>
          </form>

          <motion.p className="relative mt-7 text-center text-sm text-muted-foreground" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-semibold text-foreground hover:text-accent-magenta transition-colors duration-300">Sign up</Link>
          </motion.p>
        </div>
      </motion.div>
    </div>
  )
}
