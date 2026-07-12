'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useUIStore } from '@/stores/ui-store'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { Sparkles, Loader2, ArrowRight, Mail, ShieldAlert, Key, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

const slideVariants = {
  enter: { opacity: 0, x: 20 },
  center: { opacity: 1, x: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, x: -20, transition: { duration: 0.2 } },
}

export default function PasswordResetPage() {
  const router = useRouter()
  const { addToast } = useUIStore()
  const [step, setStep] = React.useState(1)

  const [email, setEmail] = React.useState('')
  const [token, setToken] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')

  const [error, setError] = React.useState('')
  const [success, setSuccess] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      setError('Email is required')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/password-reset/request/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const json = await res.json()
      const data = json.data || json
      if (res.ok && (json.status === 'success' || data.success)) {
        setSuccess('Reset code sent to your email.')
        setStep(2)
      } else {
        throw new Error(data.error || 'Failed to send reset code')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset code')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) {
      setError('Verification code is required')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/password-reset/verify/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token }),
      })
      const json = await res.json()
      const data = json.data || json
      if (res.ok && (json.status === 'success' || data.success)) {
        setSuccess('Code verified successfully.')
        setStep(3)
      } else {
        throw new Error(data.error || 'Invalid reset code')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid reset code')
    } finally {
      setLoading(false)
    }
  }

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPassword || !confirmPassword) {
      setError('Please fill in all fields')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/password-reset/complete/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token, new_password: newPassword }),
      })
      const json = await res.json()
      const data = json.data || json
      if (res.ok && (json.status === 'success' || data.success)) {
        setSuccess('Password reset completed successfully.')
        setTimeout(() => {
          router.push('/login')
        }, 2000)
      } else {
        throw new Error(data.error || 'Failed to reset password')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password')
    } finally {
      setLoading(false)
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

          <div className="relative">
            <Link href="/login" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent-magenta mb-6 transition-colors font-semibold">
              <ArrowLeft size={14} />
              <span>Back to Sign In</span>
            </Link>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-red-500/10 border border-red-500/25 rounded-md text-red-500 text-xs font-semibold flex items-center gap-2"
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/25 rounded-md text-emerald-600 text-xs font-semibold flex items-center gap-2"
              >
                <CheckCircle size={16} />
                <span>{success}</span>
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <div className="text-center mb-8">
                    <Link href="/" className="mb-7 inline-flex items-center justify-center gap-2">
                      <motion.div
                        whileHover={{ rotate: 180, scale: 1.1 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-xl shadow-accent-magenta/25"
                      >
                        <Sparkles className="h-6 w-6 text-white" />
                      </motion.div>
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight font-[family-name:var(--font-display)]">Reset password</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Enter your email address and we&apos;ll send you a 6-digit verification code.
                    </p>
                  </div>

                  <form onSubmit={handleRequest} className="flex flex-col gap-5">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                        <Input
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="h-12 pl-10 rounded-xl transition-all duration-300 focus:shadow-lg focus:shadow-accent-magenta/10 border-border/50 focus:border-accent-magenta/30"
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="relative w-full h-12 rounded-xl bg-foreground text-background hover:bg-foreground/90 gap-2 shadow-lg shadow-foreground/10 hover:shadow-xl hover:shadow-foreground/20 transition-all duration-500 font-semibold overflow-hidden group/btn"
                      disabled={loading}
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-accent-magenta/0 via-white/10 to-accent-magenta/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin relative" />
                      ) : (
                        <>
                          <span className="relative">Send Verification Code</span>
                          <ArrowRight className="h-4 w-4 relative" />
                        </>
                      )}
                    </Button>
                  </form>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <div className="text-center mb-8">
                    <Link href="/" className="mb-7 inline-flex items-center justify-center gap-2">
                      <motion.div
                        whileHover={{ rotate: 180, scale: 1.1 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-xl shadow-accent-magenta/25"
                      >
                        <Sparkles className="h-6 w-6 text-white" />
                      </motion.div>
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight font-[family-name:var(--font-display)]">Verify code</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      We&apos;ve sent a 6-digit code to <strong>{email}</strong>. Enter it below.
                    </p>
                  </div>

                  <form onSubmit={handleVerify} className="flex flex-col gap-5">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">6-Digit Code</label>
                      <div className="relative">
                        <ShieldAlert className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                        <Input
                          type="text"
                          placeholder="123456"
                          maxLength={6}
                          value={token}
                          onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
                          className="h-12 pl-10 rounded-xl tracking-widest font-mono text-center text-lg transition-all duration-300 focus:shadow-lg focus:shadow-accent-magenta/10 border-border/50 focus:border-accent-magenta/30"
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="relative w-full h-12 rounded-xl bg-foreground text-background hover:bg-foreground/90 gap-2 shadow-lg shadow-foreground/10 hover:shadow-xl hover:shadow-foreground/20 transition-all duration-500 font-semibold overflow-hidden group/btn"
                      disabled={loading || token.length !== 6}
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-accent-magenta/0 via-white/10 to-accent-magenta/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin relative" />
                      ) : (
                        <>
                          <span className="relative">Verify Code</span>
                          <ArrowRight className="h-4 w-4 relative" />
                        </>
                      )}
                    </Button>
                  </form>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <div className="text-center mb-8">
                    <Link href="/" className="mb-7 inline-flex items-center justify-center gap-2">
                      <motion.div
                        whileHover={{ rotate: 180, scale: 1.1 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-magenta to-block-lilac shadow-xl shadow-accent-magenta/25"
                      >
                        <Sparkles className="h-6 w-6 text-white" />
                      </motion.div>
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight font-[family-name:var(--font-display)]">New password</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Set a secure new password for your account.
                    </p>
                  </div>

                  <form onSubmit={handleComplete} className="flex flex-col gap-5">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">New Password</label>
                      <div className="relative">
                        <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                        <Input
                          type="password"
                          placeholder="Minimum 8 characters"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="h-12 pl-10 rounded-xl transition-all duration-300 focus:shadow-lg focus:shadow-accent-magenta/10 border-border/50 focus:border-accent-magenta/30"
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">Confirm Password</label>
                      <div className="relative">
                        <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                        <Input
                          type="password"
                          placeholder="Repeat new password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="h-12 pl-10 rounded-xl transition-all duration-300 focus:shadow-lg focus:shadow-accent-magenta/10 border-border/50 focus:border-accent-magenta/30"
                          disabled={loading}
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="relative w-full h-12 rounded-xl bg-foreground text-background hover:bg-foreground/90 gap-2 shadow-lg shadow-foreground/10 hover:shadow-xl hover:shadow-foreground/20 transition-all duration-500 font-semibold overflow-hidden group/btn"
                      disabled={loading}
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-accent-magenta/0 via-white/10 to-accent-magenta/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin relative" />
                      ) : (
                        <>
                          <span className="relative">Update Password</span>
                          <ArrowRight className="h-4 w-4 relative" />
                        </>
                      )}
                    </Button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
