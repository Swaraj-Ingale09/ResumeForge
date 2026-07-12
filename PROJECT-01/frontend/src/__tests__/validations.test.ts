"""
Tests for the frontend API client and utilities.
"""

import { describe, it, expect } from '@jest/globals'

describe('Feature Flags', () => {
  it('should have feature flags defined', async () => {
    const { FEATURE_FLAGS } = await import('@/lib/feature-flags')
    expect(FEATURE_FLAGS).toBeDefined()
    expect(typeof FEATURE_FLAGS.AI_COPILOT).toBe('boolean')
  })

  it('should check feature flag enabled', async () => {
    const { isFeatureEnabled } = await import('@/lib/feature-flags')
    expect(isFeatureEnabled('AI_COPILOT')).toBe(true)
    expect(isFeatureEnabled('AI_INTERVIEW_SIMULATOR')).toBe(false)
  })
})

describe('Validation Schemas', () => {
  it('should validate personal info schema', async () => {
    const { personalInfoSchema } = await import('@/lib/validations')

    const valid = personalInfoSchema.safeParse({
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@test.com',
    })
    expect(valid.success).toBe(true)

    const invalid = personalInfoSchema.safeParse({
      first_name: '',
      last_name: 'Doe',
      email: 'not-an-email',
    })
    expect(invalid.success).toBe(false)
  })

  it('should validate experience schema', async () => {
    const { experienceSchema } = await import('@/lib/validations')

    const valid = experienceSchema.safeParse({
      company: 'Tech Corp',
      position: 'Engineer',
      start_date: '2020-01',
    })
    expect(valid.success).toBe(true)

    const invalid = experienceSchema.safeParse({
      company: '',
      position: '',
    })
    expect(invalid.success).toBe(false)
  })

  it('should validate login schema', async () => {
    const { loginSchema } = await import('@/lib/validations')

    const valid = loginSchema.safeParse({
      email: 'test@test.com',
      password: 'password',
    })
    expect(valid.success).toBe(true)
  })

  it('should validate register schema with strong password', async () => {
    const { registerSchema } = await import('@/lib/validations')

    const valid = registerSchema.safeParse({
      email: 'test@test.com',
      password: 'StrongPass123',
      fullName: 'John Doe',
    })
    expect(valid.success).toBe(true)

    const weakPassword = registerSchema.safeParse({
      email: 'test@test.com',
      password: '123',
      fullName: 'John Doe',
    })
    expect(weakPassword.success).toBe(false)
  })

  it('should validate cover letter schema', async () => {
    const { coverLetterSchema } = await import('@/lib/validations')

    const valid = coverLetterSchema.safeParse({
      job_title: 'Software Engineer',
      company_name: 'Tech Corp',
    })
    expect(valid.success).toBe(true)
  })

  it('should validate job application schema', async () => {
    const { jobApplicationSchema } = await import('@/lib/validations')

    const valid = jobApplicationSchema.safeParse({
      company: 'Tech Corp',
      position: 'Engineer',
    })
    expect(valid.success).toBe(true)
  })
})
