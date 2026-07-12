'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { TrendingUp, Users, Target, Clock } from 'lucide-react'
import type { JobApplication } from '@/types'

interface JobStatsProps {
  jobs: JobApplication[]
}

const COLORS = ['#3b82f6', '#eab308', '#22c55e', '#ef4444', '#a855f7', '#6b7280']

export function JobStats({ jobs }: JobStatsProps) {
  const totalJobs = jobs.length
  const interviewCount = jobs.filter((j) => j.status === 'interview').length
  const offerCount = jobs.filter((j) => j.status === 'offer' || j.status === 'accepted').length
  const rejectedCount = jobs.filter((j) => j.status === 'rejected').length

  const responseRate = totalJobs > 0
    ? Math.round(((interviewCount + offerCount) / totalJobs) * 100)
    : 0

  const interviewRate = totalJobs > 0
    ? Math.round((interviewCount / totalJobs) * 100)
    : 0

  const statusDistribution = [
    { name: 'Applied', value: jobs.filter((j) => j.status === 'applied').length },
    { name: 'Interview', value: jobs.filter((j) => j.status === 'interview').length },
    { name: 'Offer', value: jobs.filter((j) => j.status === 'offer').length },
    { name: 'Rejected', value: jobs.filter((j) => j.status === 'rejected').length },
    { name: 'Accepted', value: jobs.filter((j) => j.status === 'accepted').length },
  ].filter((d) => d.value > 0)

  const weeklyData = React.useMemo(() => {
    const weeks: Record<string, number> = {}
    const now = new Date()
    for (let i = 7; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i * 7)
      const label = `W${8 - i}`
      weeks[label] = 0
    }
    jobs.forEach((job) => {
      if (job.applied_date) {
        const jobDate = new Date(job.applied_date)
        const diffWeeks = Math.floor((now.getTime() - jobDate.getTime()) / (7 * 24 * 60 * 60 * 1000))
        if (diffWeeks >= 0 && diffWeeks < 8) {
          const label = `W${8 - diffWeeks}`
          if (weeks[label] !== undefined) weeks[label]++
        }
      }
    })
    return Object.entries(weeks).map(([name, count]) => ({ name, applications: count }))
  }, [jobs])

  const topCompanies = React.useMemo(() => {
    const counts: Record<string, number> = {}
    jobs.forEach((job) => {
      counts[job.company] = (counts[job.company] || 0) + 1
    })
    return Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }))
  }, [jobs])

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Applications</p>
                <p className="text-2xl font-bold">{totalJobs}</p>
              </div>
              <Users className="h-5 w-5 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Response Rate</p>
                <p className="text-2xl font-bold">{responseRate}%</p>
              </div>
              <TrendingUp className="h-5 w-5 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Interview Rate</p>
                <p className="text-2xl font-bold">{interviewRate}%</p>
              </div>
              <Target className="h-5 w-5 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Active Pipeline</p>
                <p className="text-2xl font-bold">{interviewCount + offerCount}</p>
              </div>
              <Clock className="h-5 w-5 text-gray-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Applications Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="applications"
                    stroke="#000"
                    strokeWidth={2}
                    dot={{ fill: '#000' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className="h-40 w-40 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {statusDistribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {statusDistribution.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: COLORS[i % COLORS.length] }}
                      />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <span className="text-sm font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {topCompanies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top Companies Applied To</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCompanies} layout="vertical">
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#000" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
