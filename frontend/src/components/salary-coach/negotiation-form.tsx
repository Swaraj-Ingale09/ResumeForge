'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem
} from '@/components/ui/select'
import { Loader2, DollarSign, Building2, Briefcase } from 'lucide-react'

const COMMON_ROLES = [
  'Senior Frontend Engineer',
  'Senior Backend Engineer',
  'Full Stack Developer',
  'DevOps Engineer',
  'Data Engineer',
  'Machine Learning Engineer',
  'Engineering Manager',
  'Staff Engineer',
  'Principal Engineer',
  'Product Manager',
  'UX Designer',
  'Data Scientist',
  'Cloud Architect',
  'Security Engineer',
  'Mobile Developer',
]

interface NegotiationFormProps {
  onSubmit: (payload: {
    target_role: string
    target_company: string
    offered_salary: number
  }) => void
  isLoading: boolean
}

export function NegotiationForm({ onSubmit, isLoading }: NegotiationFormProps) {
  const [role, setRole] = React.useState('')
  const [company, setCompany] = React.useState('')
  const [salary, setSalary] = React.useState('')
  const [showCustomRole, setShowCustomRole] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = parseFloat(salary)
    if (!role || !company || isNaN(parsed) || parsed <= 0) return
    onSubmit({
      target_role: role,
      target_company: company,
      offered_salary: parsed,
    })
  }

  const isFormValid = role.trim() !== '' && company.trim() !== '' && parseFloat(salary) > 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          New Negotiation Session
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="role">Target Role</Label>
            {showCustomRole ? (
              <div className="flex gap-2">
                <Input
                  id="role"
                  placeholder="e.g. Senior Software Engineer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCustomRole(false)
                    setRole('')
                  }}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {COMMON_ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCustomRole(true)}
                >
                  Custom
                </Button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="company"
                placeholder="e.g. Google, Stripe, Airbnb"
                className="pl-9"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="salary">Offered Salary (USD)</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="salary"
                type="number"
                placeholder="e.g. 150000"
                className="pl-9"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                min="0"
                step="1000"
                required
              />
            </div>
            {salary && parseFloat(salary) > 0 && (
              <p className="text-xs text-gray-500">
                {parseFloat(salary).toLocaleString('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  maximumFractionDigits: 0,
                })} per year
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={!isFormValid || isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing Market Data...
              </>
            ) : (
              <>
                <Briefcase className="mr-2 h-4 w-4" />
                Start Negotiation
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
