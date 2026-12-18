/**
 * Copilot action definitions.
 * Each action maps to an AI rewrite operation.
 */
export type CopilotActionId =
  | 'improve'
  | 'shorten'
  | 'lengthen'
  | 'professional'
  | 'fix-grammar'
  | 'add-metrics'
  | 'ats-optimize'

export interface CopilotAction {
  id: CopilotActionId
  label: string
  icon: string
  prompt: string
  description: string
}

export const COPILOT_ACTIONS: CopilotAction[] = [
  {
    id: 'improve',
    label: 'Improve',
    icon: 'Sparkles',
    prompt: 'Improve this text to be more impactful and clear while preserving the original meaning:',
    description: 'Make it more compelling',
  },
  {
    id: 'shorten',
    label: 'Shorten',
    icon: 'Minimize2',
    prompt: 'Rewrite this text to be more concise while keeping all key information:',
    description: 'Make it more concise',
  },
  {
    id: 'lengthen',
    label: 'Expand',
    icon: 'Maximize2',
    prompt: 'Expand this text with more detail and context while staying relevant:',
    description: 'Add more detail',
  },
  {
    id: 'professional',
    label: 'Professional',
    icon: 'Briefcase',
    prompt: 'Rewrite this in a more professional, formal tone suitable for a corporate resume:',
    description: 'Formal tone',
  },
  {
    id: 'fix-grammar',
    label: 'Fix Grammar',
    icon: 'CheckCircle',
    prompt: 'Fix any grammar, spelling, or punctuation errors in this text:',
    description: 'Fix errors',
  },
  {
    id: 'add-metrics',
    label: 'Add Metrics',
    icon: 'TrendingUp',
    prompt: 'Rewrite this to include quantifiable metrics and numbers where possible. If no specific numbers are mentioned, suggest plausible placeholders like [X] or [Y%]:',
    description: 'Add numbers',
  },
  {
    id: 'ats-optimize',
    label: 'ATS Optimize',
    icon: 'Target',
    prompt: 'Rewrite this text to be ATS-friendly. Use standard industry keywords, action verbs, and clear formatting that ATS systems can parse:',
    description: 'Optimize for ATS',
  },
]
