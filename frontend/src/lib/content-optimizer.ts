const WEAK_STARTERS: Record<string, string> = {
  'responsible for': 'Led',
  'helped with': 'Contributed to',
  'worked on': 'Developed',
  'assisted with': 'Supported',
  'was involved in': 'Participated in',
  'part of': 'Contributed to',
  'did': 'Executed',
  'handled': 'Managed',
  'took care of': 'Managed',
  'dealt with': 'Resolved',
  'was responsible for': 'Directed',
  'made': 'Created',
  'put together': 'Assembled',
  'came up with': 'Designed',
  'looked at': 'Evaluated',
  'fixed': 'Troubleshot',
  'set up': 'Implemented',
  'got': 'Secured',
  'tried to': 'Attempted',
  'was able to': 'Successfully',
}

const STRONG_ACTION_VERBS: Record<string, string[]> = {
  leadership: [
    'Directed',
    'Orchestrated',
    'Spearheaded',
    'Championed',
    'Mobilized',
    'Governed',
    'Steered',
  ],
  achievement: [
    'Surpassed',
    'Exceeded',
    'Attained',
    'Achieved',
    'Outperformed',
    'Captured',
    'Earned',
  ],
  creation: [
    'Architected',
    'Engineered',
    'Devised',
    'Formulated',
    'Conceptualized',
    'Pioneered',
    'Originated',
  ],
  improvement: [
    'Optimized',
    'Streamlined',
    'Enhanced',
    'Revamped',
    'Refined',
    'Elevated',
    'Transformed',
  ],
  analysis: [
    'Analyzed',
    'Assessed',
    'Evaluated',
    'Diagnosed',
    'Investigated',
    'Audited',
    'Quantified',
  ],
  communication: [
    'Presented',
    'Authored',
    'Negotiated',
    'Advocated',
    'Articulated',
    'Facilitated',
    'Persuaded',
  ],
  technical: [
    'Automated',
    'Integrated',
    'Deployed',
    'Migrated',
    'Scaled',
    'Debugged',
    'Implemented',
  ],
  management: [
    'Directed',
    'Coordinated',
    'Supervised',
    'Administered',
    'Oversaw',
    'Managed',
    'Allocated',
  ],
}

const IMPACT_WORDS = new Set([
  'revenue',
  'profit',
  'growth',
  'increase',
  'decrease',
  'reduce',
  'savings',
  'efficiency',
  'productivity',
  'performance',
  'retention',
  'acquisition',
  'conversion',
  'engagement',
  'conversion',
  'accuracy',
  'speed',
  'uptime',
  'downtime',
  'scalability',
  'reliability',
  'customers',
  'users',
  'clients',
  'team',
  'budget',
  'cost',
  'time',
  'error',
  'defect',
  'bug',
  'launch',
  'release',
  'delivery',
  'deadline',
  'milestone',
  'target',
  'goal',
  'quota',
  'kpi',
  'roi',
  'award',
  'recognition',
])

function scoreBullet(bullet: string): number {
  let score = 0
  const lower = bullet.toLowerCase()
  const words = lower.split(/\s+/)

  const hasStrongStarter = Object.values(STRONG_ACTION_VERBS)
    .flat()
    .some((v) => lower.startsWith(v.toLowerCase()))
  if (hasStrongStarter) score += 25

  const hasQuantification = /\d+/.test(bullet)
  if (hasQuantification) score += 25

  const hasImpactWord = words.some((w) => IMPACT_WORDS.has(w.replace(/[^a-z]/g, '')))
  if (hasImpactWord) score += 15

  const specificityScore = Math.min(
    15,
    words.filter((w) => IMPACT_WORDS.has(w.replace(/[^a-z]/g, ''))).length * 5
  )
  score += specificityScore

  if (words.length >= 8 && words.length <= 30) score += 10
  else if (words.length >= 5 && words.length <= 40) score += 5

  if (/increase|decrease|improve|reduce|grow|save|generate|drive|boost/i.test(bullet)) {
    score += 10
  }

  return Math.min(100, score)
}

function generateSuggestions(original: string, optimized: string, score: number): string[] {
  const suggestions: string[] = []
  const lower = original.toLowerCase()

  const hasWeakStarter = Object.keys(WEAK_STARTERS).some((starter) => lower.startsWith(starter))
  if (hasWeakStarter) {
    suggestions.push('Replace weak starter with a strong action verb')
  }

  if (!/\d+/.test(original)) {
    suggestions.push('Add quantifiable metrics (numbers, percentages, dollar amounts)')
  }

  if (!/team|led|managed|coordinated/i.test(original) && original.split(/\s+/).length < 10) {
    suggestions.push('Add more detail about scope or impact')
  }

  const hasImpact = /\b(increase|decrease|reduce|improve|grow|save|generate|drive|boost|revenue|profit|cost|time|error|customer|user|team|performance)\b/i.test(
    original
  )
  if (!hasImpact) {
    suggestions.push('Include business impact language (revenue, cost, time, performance)')
  }

  const words = original.split(/\s+/).length
  if (words > 40) {
    suggestions.push('Tighten the bullet to under 40 words for better readability')
  }
  if (words < 8) {
    suggestions.push('Expand with more context about the task and result')
  }

  if (score < 50) {
    suggestions.push('Consider restructuring with the X-Y-Z format: what you did, the result, and how')
  }

  if (
    !/designed|developed|created|built|implemented|launched|led|managed|optimized/i.test(original)
  ) {
    suggestions.push('Start with a more dynamic verb that conveys ownership')
  }

  return suggestions
}

export function optimizeBullet(
  input: string,
  role?: string
): {
  original: string
  optimized: string
  score: number
  suggestions: string[]
} {
  const trimmed = input.trim()
  let result = trimmed
  const lower = trimmed.toLowerCase()

  for (const [weak, strong] of Object.entries(WEAK_STARTERS)) {
    if (lower.startsWith(weak)) {
      const rest = trimmed.slice(weak.length)
      result = strong + (rest.startsWith(',') || rest.startsWith(' ') ? rest : ' ' + rest)
      break
    }
  }

  if (!/\d+/.test(result)) {
    const quantPattern =
      /\b(increased|decreased|improved|reduced|grew|saved|generated|drove|boosted|delivered|managed|led|oversaw|coordinated|completed)\b/i
    const match = result.match(quantPattern)
    if (match) {
      const insertPoint = result.indexOf(match[0]) + match[0].length
      const wordAfter = result.slice(insertPoint).trim()
      if (wordAfter.startsWith(' ')) {
        result = result.slice(0, insertPoint) + ' by [X%/$X/X units]' + result.slice(insertPoint)
      } else {
        result = result.slice(0, insertPoint) + ' [X%/$X/X units]' + result.slice(insertPoint)
      }
    }
  }

  const lowerResult = result.toLowerCase()
  const hasImpact = /\b(increase|decrease|reduce|improve|grow|save|generate|drive|boost|revenue|profit|cost|time|error|customer|user|team|performance)\b/i.test(
    result
  )
  if (!hasImpact) {
    const byIndex = /\bby\b/.test(result) ? result.search(/\bby\b/) : -1
    if (byIndex === -1) {
      result = result.replace(/\.$/, '') + ', resulting in improved [metric]'
    }
  }

  const score = scoreBullet(result)
  const suggestions = generateSuggestions(trimmed, result, score)

  return {
    original: trimmed,
    optimized: result,
    score,
    suggestions,
  }
}
