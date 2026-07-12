import { Resume, ResumeTheme } from '@/types'
import { ModernTemplate } from './modern'
import { ClassicTemplate } from './classic'
import { MinimalTemplate } from './minimal'
import { CreativeTemplate } from './creative'
import { ExecutiveTemplate } from './executive'
import { ProfessionalTemplate } from './professional'
import { ITTemplate } from './it'
import { FunctionalTemplate } from './functional'
import { CollegeTemplate } from './college'
import { SkillBasedTemplate } from './skill-based'
import { HybridTemplate } from './hybrid'
import { SimpleTemplate } from './simple'
import { TechTemplate } from './tech'
import { ChronologicalTemplate } from './chronological'
import { CombinedTemplate } from './combined'
import { DesignerTemplate } from './designer'

export interface TemplateProps {
  resume: Resume
  theme: ResumeTheme
  scale?: number
  fluid?: boolean
}

export const TEMPLATE_REGISTRY: Record<string, React.ComponentType<TemplateProps>> = {
  modern: ModernTemplate,
  classic: ClassicTemplate,
  minimal: MinimalTemplate,
  creative: CreativeTemplate,
  executive: ExecutiveTemplate,
  professional: ProfessionalTemplate,
  it: ITTemplate,
  functional: FunctionalTemplate,
  college: CollegeTemplate,
  'skill-based': SkillBasedTemplate,
  hybrid: HybridTemplate,
  simple: SimpleTemplate,
  tech: TechTemplate,
  chronological: ChronologicalTemplate,
  combined: CombinedTemplate,
  designer: DesignerTemplate,
}

export function getTemplate(id: string): React.ComponentType<TemplateProps> {
  return TEMPLATE_REGISTRY[id] || ModernTemplate
}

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
