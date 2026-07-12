'use client'

import * as React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/auth-store'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { FileText, ArrowRight, Loader2, Plus, Sparkles, BarChart3, Briefcase, Clock } from 'lucide-react'
import type { Resume } from '@/types'
import { FadeIn, StaggerContainer, StaggerItem, CountUpOdometer } from '@/components/ui/animated'

const quickActions = [
  { title: 'Build a Resume', description: 'Create a professional resume with our builder', href: '/resume/builder', color: 'from-block-lime to-block-mint', icon: FileText },
  { title: 'Analyze Resume', description: 'Get AI feedback on your existing resume', href: '/resume/analyze', color: 'from-block-lilac to-accent-magenta', icon: Sparkles },
  { title: 'Track Applications', description: 'Organize your job search in one place', href: '/jobs', color: 'from-block-mint to-block-lime', icon: Briefcase },
]

function ProgressRing({ progress, size = 40 }: { progress: number; size?: number }) {
  const radius = (size - 4) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (progress / 100) * circumference

  return (
    <svg width={size} height={size} className="absolute -top-1 -right-1">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(var(--accent-magenta) / 0.1)" strokeWidth={2} />
      <motion.circle
        cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(var(--accent-magenta))" strokeWidth={2} strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  )
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [isLoading, setIsLoading] = React.useState(true)
  const [resumesCount, setResumesCount] = React.useState(0)
  const [recentResumes, setRecentResumes] = React.useState<Resume[]>([])
  const [jobsApplied, setJobsApplied] = React.useState(0)
  const [avgScore, setAvgScore] = React.useState<number | null>(null)

  React.useEffect(() => {
    async function loadData() {
      try {
        const resumeData = await api.get<{ results: Record<string, unknown>[]; count: number }>('/resumes/')
        const parsed = resumeData.results.map((r) => {
          const pd = (r.parsed_data || {}) as Record<string, unknown>
          return {
            id: r.id as string,
            user_id: 'api',
            title: r.title || 'Untitled',
            template: r.template_id || 'modern',
            personal_info: pd.personal_info || { first_name: '', last_name: '', email: '', phone: '', location: '' },
            summary: pd.summary || '',
            experience: pd.experience || [],
            education: pd.education || [],
            skills: pd.skills || [],
            projects: pd.projects || [],
            certifications: pd.certifications || [],
            created_at: r.created_at || new Date().toISOString(),
            updated_at: r.updated_at || new Date().toISOString(),
          }
        }) as unknown as Resume[]
        setResumesCount(resumeData.count || parsed.length)
        const sorted = [...parsed].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        setRecentResumes(sorted.slice(0, 5))
      } catch {
        setResumesCount(0)
        setRecentResumes([])
      }

      try {
        const stats = await api.get<{ total: number; applied_count: number }>('/jobs/stats/')
        setJobsApplied(stats.applied_count || 0)
      } catch {
        setJobsApplied(0)
      }

      setIsLoading(false)
    }
    loadData()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <FadeIn>
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]">
            Welcome back, {user?.full_name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1.5 text-muted-foreground">Here&apos;s an overview of your resume building journey.</p>
        </div>
      </FadeIn>

      <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" staggerDelay={0.06}>
        <StaggerItem>
          <Link href="/resume/builder">
            <motion.div whileHover={{ y: -3, scale: 1.01 }} className="group relative overflow-hidden rounded-2xl border border-border/40 bg-card/50 p-5 transition-all hover:border-border/80 hover:shadow-lg hover:shadow-black/[0.02] dark:hover:shadow-black/[0.1]">
              <ProgressRing progress={resumesCount > 0 ? Math.min(resumesCount * 20, 100) : 0} />
              <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-block-lime/15 to-block-mint/15 blur-2xl" />
              <div className="relative">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Resumes</p>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-block-lime/10"><FileText className="h-4 w-4 text-block-lime" /></div>
                </div>
                <p className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]"><CountUpOdometer end={resumesCount} duration={1.5} /></p>
              </div>
            </motion.div>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <motion.div whileHover={{ y: -3, scale: 1.01 }} className="group relative overflow-hidden rounded-2xl border border-border/40 bg-card/50 p-5 transition-all hover:border-border/80 hover:shadow-lg hover:shadow-black/[0.02] dark:hover:shadow-black/[0.1]">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-block-lilac/15 to-accent-magenta/15 blur-2xl" />
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Score</p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-block-lilac/10"><BarChart3 className="h-4 w-4 text-block-lilac" /></div>
              </div>
              <p className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]">{avgScore !== null ? `${avgScore}` : '--'}</p>
            </div>
          </motion.div>
        </StaggerItem>

        <StaggerItem>
          <Link href="/jobs">
            <motion.div whileHover={{ y: -3, scale: 1.01 }} className="group relative overflow-hidden rounded-2xl border border-border/40 bg-card/50 p-5 transition-all hover:border-border/80 hover:shadow-lg hover:shadow-black/[0.02] dark:hover:shadow-black/[0.1]">
              <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-block-mint/15 to-block-lime/15 blur-2xl" />
              <div className="relative">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Applied</p>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-block-mint/10"><Briefcase className="h-4 w-4 text-block-mint" /></div>
                </div>
                <p className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]"><CountUpOdometer end={jobsApplied} duration={1.5} /></p>
              </div>
            </motion.div>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <motion.div whileHover={{ y: -3, scale: 1.01 }} className="group relative overflow-hidden rounded-2xl border border-border/40 bg-card/50 p-5 transition-all hover:border-border/80 hover:shadow-lg hover:shadow-black/[0.02] dark:hover:shadow-black/[0.1]">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-block-pink/15 to-block-coral/15 blur-2xl" />
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Active</p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-block-pink/10"><Clock className="h-4 w-4 text-block-pink" /></div>
              </div>
              <p className="text-sm font-medium">Just now</p>
            </div>
          </motion.div>
        </StaggerItem>
      </StaggerContainer>

      <FadeIn delay={0.2}>
        <div>
          <h2 className="mb-4 text-lg font-semibold font-[family-name:var(--font-display)]">Quick Actions</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {quickActions.map((action) => (
              <Link key={action.href} href={action.href}>
                <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.3, ease: [0.33, 1, 0.68, 1] }}
                  className="group relative overflow-hidden rounded-2xl border border-border/40 bg-card/50 p-6 transition-all duration-300 hover:border-border/80 hover:shadow-lg hover:shadow-black/[0.02] dark:hover:shadow-black/[0.1]">
                  <div className={`absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${action.color} opacity-[0.12] blur-3xl transition-opacity duration-500 group-hover:opacity-[0.2]`} />
                  <div className="relative">
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-muted/40 transition-colors duration-300 group-hover:bg-muted/60">
                      <action.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mb-1.5 font-semibold">{action.title}</h3>
                    <p className="mb-4 text-sm text-muted-foreground">{action.description}</p>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-foreground">
                      Get started <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </FadeIn>

      {recentResumes.length > 0 && (
        <FadeIn delay={0.3}>
          <div className="rounded-2xl border border-border/40 bg-card/50 overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/30 px-6 py-4">
              <div>
                <h2 className="font-semibold font-[family-name:var(--font-display)]">Recent Resumes</h2>
                <p className="text-xs text-muted-foreground">Your most recently created resumes</p>
              </div>
              <Link href="/resume/builder">
                <Button variant="ghost" size="sm" className="gap-1.5 text-xs"><Plus className="h-3.5 w-3.5" /> New</Button>
              </Link>
            </div>
            <div className="divide-y divide-border/30">
              {recentResumes.map((resume, index) => (
                <motion.div key={resume.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04 }}>
                  <Link href={`/resume/builder?resume=${resume.id}`} className="flex items-center justify-between px-6 py-3.5 transition-colors hover:bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted/40"><FileText className="h-4 w-4 text-muted-foreground" /></div>
                      <div>
                        <p className="text-sm font-medium">{resume.title}</p>
                        <p className="text-xs text-muted-foreground">{resume.personal_info?.professional_title || resume.template}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{new Date(resume.created_at).toLocaleDateString()}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </FadeIn>
      )}
    </div>
  )
}
