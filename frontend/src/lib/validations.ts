/**
 * Zod validation schemas for ResumeForge frontend forms.
 */

import { z } from 'zod'

// ─── Personal Info ────────────────────────────────────────────────────────────

export const personalInfoSchema = z.object({
  first_name: z.string().min(1, 'First name is required').max(100),
  last_name: z.string().min(1, 'Last name is required').max(100),
  email: z.string().email('Invalid email address'),
  phone: z.string().max(20).optional().default(''),
  location: z.string().max(200).optional().default(''),
  linkedin_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  github_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  portfolio_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  website_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  professional_title: z.string().max(200).optional().default(''),
})

export type PersonalInfoFormData = z.infer<typeof personalInfoSchema>

// ─── Experience ───────────────────────────────────────────────────────────────

export const experienceSchema = z.object({
  id: z.string().optional(),
  company: z.string().min(1, 'Company name is required').max(200),
  position: z.string().min(1, 'Position is required').max(200),
  location: z.string().max(200).optional().default(''),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().optional().default(''),
  is_current: z.boolean().optional().default(false),
  description: z.string().optional().default(''),
  highlights: z.array(z.string().max(500)).optional().default([]),
})

export type ExperienceFormData = z.infer<typeof experienceSchema>

// ─── Education ────────────────────────────────────────────────────────────────

export const educationSchema = z.object({
  id: z.string().optional(),
  institution: z.string().min(1, 'Institution is required').max(200),
  degree: z.string().min(1, 'Degree is required').max(200),
  field_of_study: z.string().min(1, 'Field of study is required').max(200),
  start_date: z.string().optional().default(''),
  end_date: z.string().optional().default(''),
  gpa: z.string().max(10).optional().default(''),
  highlights: z.array(z.string().max(500)).optional().default([]),
})

export type EducationFormData = z.infer<typeof educationSchema>

// ─── Skills ───────────────────────────────────────────────────────────────────

export const skillSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Skill name is required').max(100),
  category: z.string().max(50).optional().default('technical'),
  proficiency: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional().default('intermediate'),
})

export type SkillFormData = z.infer<typeof skillSchema>

// ─── Projects ─────────────────────────────────────────────────────────────────

export const projectSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Project name is required').max(200),
  description: z.string().optional().default(''),
  url: z.string().url('Invalid URL').optional().or(z.literal('')),
  github_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  technologies: z.array(z.string().max(100)).optional().default([]),
  highlights: z.array(z.string().max(500)).optional().default([]),
  start_date: z.string().optional().default(''),
  end_date: z.string().optional().default(''),
})

export type ProjectFormData = z.infer<typeof projectSchema>

// ─── Certifications ───────────────────────────────────────────────────────────

export const certificationSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Certification name is required').max(200),
  issuer: z.string().min(1, 'Issuer is required').max(200),
  date_obtained: z.string().optional().default(''),
  expiry_date: z.string().optional().default(''),
  credential_id: z.string().max(200).optional().default(''),
  credential_url: z.string().url('Invalid URL').optional().or(z.literal('')),
})

export type CertificationFormData = z.infer<typeof certificationSchema>

// ─── Resume ───────────────────────────────────────────────────────────────────

export const resumeCreateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  template_id: z.string().max(100).optional().default('modern'),
})

export type ResumeCreateFormData = z.infer<typeof resumeCreateSchema>

// ─── Cover Letter ─────────────────────────────────────────────────────────────

export const coverLetterSchema = z.object({
  job_title: z.string().min(1, 'Job title is required').max(200),
  company_name: z.string().min(1, 'Company name is required').max(200),
  job_description: z.string().optional().default(''),
  tone: z.enum(['professional', 'enthusiastic', 'concise', 'storytelling']).optional().default('professional'),
})

export type CoverLetterFormData = z.infer<typeof coverLetterSchema>

// ─── Job Application ──────────────────────────────────────────────────────────

export const jobApplicationSchema = z.object({
  company: z.string().min(1, 'Company name is required').max(200),
  position: z.string().min(1, 'Position is required').max(200),
  location: z.string().max(200).optional().default(''),
  url: z.string().url('Invalid URL').optional().or(z.literal('')),
  salary_range: z.string().max(50).optional().default(''),
  status: z.enum(['wishlist', 'applied', 'interview', 'offer', 'rejected', 'accepted']).optional().default('wishlist'),
  notes: z.string().optional().default(''),
  applied_date: z.string().optional().default(''),
  follow_up_date: z.string().optional().default(''),
})

export type JobApplicationFormData = z.infer<typeof jobApplicationSchema>

// ─── Skill Gap Analysis ───────────────────────────────────────────────────────

export const skillGapSchema = z.object({
  target_role: z.string().min(1, 'Target role is required').max(200),
  job_description: z.string().optional().default(''),
  current_skills: z.array(z.string().max(100)).optional().default([]),
})

export type SkillGapFormData = z.infer<typeof skillGapSchema>

// ─── Interview Questions ──────────────────────────────────────────────────────

export const interviewQuestionSchema = z.object({
  job_title: z.string().min(1, 'Job title is required').max(200),
  company: z.string().max(200).optional().default(''),
  job_description: z.string().optional().default(''),
  question_count: z.number().min(1).max(20).optional().default(5),
  question_types: z.array(
    z.enum(['behavioral', 'technical', 'situational', 'cultural'])
  ).optional().default(['behavioral', 'technical']),
})

export type InterviewQuestionFormData = z.infer<typeof interviewQuestionSchema>

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export type LoginFormData = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/\d/, 'Password must contain at least one number'),
  fullName: z.string().min(2, 'Full name is required').max(200),
})

export type RegisterFormData = z.infer<typeof registerSchema>

// ─── Settings ─────────────────────────────────────────────────────────────────

export const profileUpdateSchema = z.object({
  first_name: z.string().max(100).optional(),
  last_name: z.string().max(100).optional(),
  bio: z.string().max(1000).optional(),
  job_title: z.string().max(200).optional(),
  company: z.string().max(200).optional(),
  location: z.string().max(200).optional(),
  linkedin_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  portfolio_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  github_username: z.string().max(100).optional(),
})

export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>

export const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/\d/, 'Password must contain at least one number'),
  confirm_password: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.new_password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
})

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>
