'use client'

import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import type { JobApplication, JobStatus } from '@/types'

interface JobFormProps {
  job?: JobApplication | null
  onSave: (job: Partial<JobApplication>) => void
  onCancel: () => void
}

export function JobForm({ job, onSave, onCancel }: JobFormProps) {
  const [form, setForm] = React.useState({
    company: job?.company || '',
    position: job?.position || '',
    location: job?.location || '',
    url: job?.url || '',
    salary_range: job?.salary_range || '',
    status: (job?.status || 'applied') as JobStatus,
    resume_id: job?.resume_id || '',
    notes: job?.notes || '',
    applied_date: job?.applied_date || new Date().toISOString().split('T')[0],
  })

  const [companySuggestions] = React.useState([
    'Google', 'Microsoft', 'Amazon', 'Apple', 'Meta', 'Netflix', 'Uber', 'Airbnb',
    'Stripe', 'Shopify', 'Vercel', 'Supabase', 'OpenAI', 'Anthropic',
  ])

  const [showSuggestions, setShowSuggestions] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Company Name *</label>
        <div className="relative">
          <Input
            placeholder="e.g., Google"
            value={form.company}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, company: e.target.value }))
              setShowSuggestions(true)
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            required
          />
          {showSuggestions && form.company && (
            <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
              {companySuggestions
                .filter((c) => c.toLowerCase().includes(form.company.toLowerCase()))
                .slice(0, 5)
                .map((company) => (
                  <button
                    key={company}
                    type="button"
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50"
                    onClick={() => {
                      setForm((prev) => ({ ...prev, company }))
                      setShowSuggestions(false)
                    }}
                  >
                    {company}
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Position Title *</label>
        <Input
          placeholder="e.g., Senior Software Engineer"
          value={form.position}
          onChange={(e) => setForm((prev) => ({ ...prev, position: e.target.value }))}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Location</label>
          <Input
            placeholder="e.g., San Francisco, CA"
            value={form.location}
            onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Salary Range</label>
          <Input
            placeholder="e.g., $120,000 - $160,000"
            value={form.salary_range}
            onChange={(e) => setForm((prev) => ({ ...prev, salary_range: e.target.value }))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Job URL</label>
        <Input
          placeholder="https://..."
          value={form.url}
          onChange={(e) => setForm((prev) => ({ ...prev, url: e.target.value }))}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Status</label>
          <Select value={form.status} onValueChange={(v) => setForm((prev) => ({ ...prev, status: v as JobStatus }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="wishlist">Wishlist</SelectItem>
              <SelectItem value="applied">Applied</SelectItem>
              <SelectItem value="interview">Interview</SelectItem>
              <SelectItem value="offer">Offer</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Applied Date</label>
          <Input
            type="date"
            value={form.applied_date}
            onChange={(e) => setForm((prev) => ({ ...prev, applied_date: e.target.value }))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Resume Used</label>
        <Select value={form.resume_id} onValueChange={(v) => setForm((prev) => ({ ...prev, resume_id: v }))}>
          <SelectTrigger>
            <SelectValue placeholder="Select resume" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Senior Engineer Resume</SelectItem>
            <SelectItem value="2">Full Stack Developer Resume</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Notes</label>
        <Textarea
          placeholder="Any notes about this application..."
          value={form.notes}
          onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {job ? 'Update' : 'Add'} Application
        </Button>
      </div>
    </form>
  )
}
