import React from 'react'
import { Resume, ResumeTheme } from '@/types'

export interface TemplateProps {
  resume: Resume
  theme: ResumeTheme
  scale?: number
  fluid?: boolean
}

// Template metadata only - no component imports
export const ALL_TEMPLATES = [
  { id: 'modern', name: 'Modern', category: 'modern', description: 'Clean contemporary design' },
  { id: 'classic', name: 'Classic', category: 'classic', description: 'Traditional professional' },
  { id: 'minimal', name: 'Minimal', category: 'minimal', description: 'Maximum whitespace' },
  { id: 'creative', name: 'Creative', category: 'creative', description: 'Bold sidebar layout' },
  { id: 'executive', name: 'Executive', category: 'executive', description: 'Senior professional' },
  { id: 'professional', name: 'Professional', category: 'classic', description: 'Corporate standard' },
  { id: 'it', name: 'IT Specialist', category: 'modern', description: 'Tech-focused layout' },
  { id: 'functional', name: 'Functional', category: 'modern', description: 'Skills-focused' },
  { id: 'college', name: 'College', category: 'minimal', description: 'Entry-level friendly' },
  { id: 'skill-based', name: 'Skill-Based', category: 'modern', description: 'Competency showcase' },
  { id: 'hybrid', name: 'Hybrid', category: 'modern', description: 'Best of all worlds' },
  { id: 'simple', name: 'Simple', category: 'minimal', description: 'Clean and straightforward' },
  { id: 'tech', name: 'Tech', category: 'modern', description: 'Developer portfolio style' },
  { id: 'chronological', name: 'Chronological', category: 'classic', description: 'Timeline-based' },
  { id: 'combined', name: 'Combined', category: 'modern', description: 'Chronological + Skills' },
  { id: 'designer', name: 'Designer', category: 'creative', description: 'Visual portfolio' },
]

// Lazy-loaded template cache
const templateCache = new Map<string, React.LazyExoticComponent<React.ComponentType<TemplateProps>>>()

function createLazyTemplate(importFn: () => Promise<{ default: React.ComponentType<TemplateProps> }>) {
  return React.lazy(importFn)
}

// Template import map - only loads when requested
const TEMPLATE_IMPORTS: Record<string, () => Promise<{ default: React.ComponentType<TemplateProps> }>> = {
  modern: () => import('./modern').then(m => ({ default: m.ModernTemplate })),
  classic: () => import('./classic').then(m => ({ default: m.ClassicTemplate })),
  minimal: () => import('./minimal').then(m => ({ default: m.MinimalTemplate })),
  creative: () => import('./creative').then(m => ({ default: m.CreativeTemplate })),
  executive: () => import('./executive').then(m => ({ default: m.ExecutiveTemplate })),
  professional: () => import('./professional').then(m => ({ default: m.ProfessionalTemplate })),
  it: () => import('./it').then(m => ({ default: m.ITTemplate })),
  functional: () => import('./functional').then(m => ({ default: m.FunctionalTemplate })),
  college: () => import('./college').then(m => ({ default: m.CollegeTemplate })),
  'skill-based': () => import('./skill-based').then(m => ({ default: m.SkillBasedTemplate })),
  hybrid: () => import('./hybrid').then(m => ({ default: m.HybridTemplate })),
  simple: () => import('./simple').then(m => ({ default: m.SimpleTemplate })),
  tech: () => import('./tech').then(m => ({ default: m.TechTemplate })),
  chronological: () => import('./chronological').then(m => ({ default: m.ChronologicalTemplate })),
  combined: () => import('./combined').then(m => ({ default: m.CombinedTemplate })),
  designer: () => import('./designer').then(m => ({ default: m.DesignerTemplate })),
}

export function getTemplate(id: string): React.LazyExoticComponent<React.ComponentType<TemplateProps>> {
  if (!templateCache.has(id)) {
    const importFn = TEMPLATE_IMPORTS[id] || TEMPLATE_IMPORTS.modern
    templateCache.set(id, createLazyTemplate(importFn))
  }
  return templateCache.get(id)!
}
