'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { useUIStore } from '@/stores/ui-store'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Wrench,
  Plus,
  X,
  Sparkles,
  Code,
  Brain,
  Globe,
  WrenchIcon,
} from 'lucide-react'
import { api } from '@/lib/api'
import { SKILL_CATEGORIES } from '@/lib/constants'
import type { Skill } from '@/types'

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Programming Languages': <Code className="h-3.5 w-3.5" />,
  'Frameworks': <Wrench className="h-3.5 w-3.5" />,
  'Tools': <WrenchIcon className="h-3.5 w-3.5" />,
  'Soft Skills': <Brain className="h-3.5 w-3.5" />,
  'Other': <Globe className="h-3.5 w-3.5" />,
}

const PROFICIENCY_LEVELS: Skill['proficiency'][] = [
  'beginner',
  'intermediate',
  'advanced',
  'expert',
]

const COMMON_SKILLS: Record<string, string[]> = {
  'Programming Languages': ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'Go', 'Rust', 'Ruby'],
  'Frameworks': ['React', 'Next.js', 'Vue.js', 'Angular', 'Node.js', 'Express', 'Django', 'Flask'],
  'Tools': ['Git', 'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'CI/CD', 'Webpack'],
  'Databases': ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch', 'DynamoDB'],
  'Soft Skills': ['Leadership', 'Communication', 'Problem Solving', 'Teamwork', 'Time Management'],
  'Other': ['Agile', 'Scrum', 'REST API', 'GraphQL', 'Testing', 'DevOps'],
}

export function SkillsStep() {
  const { currentResume, addSkill, removeSkill, updateSkill } = useResumeStore()
  const { addToast } = useUIStore()
  const [inputValue, setInputValue] = React.useState('')
  const [selectedCategory, setSelectedCategory] = React.useState<string>(
    SKILL_CATEGORIES[0]
  )
  const [selectedProficiency, setSelectedProficiency] = React.useState<Skill['proficiency']>(
    'intermediate'
  )
  const [showSuggestions, setShowSuggestions] = React.useState(false)
  const [isSuggesting, setIsSuggesting] = React.useState(false)

  if (!currentResume) return null

  const handleAddSkill = (name: string) => {
    if (!name.trim()) return
    const trimmed = name.trim()
    const exists = currentResume.skills.some(
      (s) => s.name.toLowerCase() === trimmed.toLowerCase()
    )
    if (exists) {
      addToast({ title: 'Skill already added', variant: 'warning' })
      return
    }
    addSkill({
      name: trimmed,
      category: selectedCategory,
      proficiency: selectedProficiency,
    })
    setInputValue('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddSkill(inputValue)
    }
  }

  const handleAISuggest = async () => {
    setIsSuggesting(true)
    try {
      const content = currentResume.experience
        .map((e) => `${e.position} at ${e.company}: ${e.highlights.join('. ')}`)
        .join('\n')
      const data = await api.post<{ skills: Array<{ name: string; category: string }> }>('/skill-gap/extract-skills/', {
        source_type: 'resume',
        content: content || currentResume.summary || 'General software engineer',
        target_role: currentResume.personal_info.professional_title || '',
      })
      const skills = Array.isArray(data.skills) ? data.skills : []
      skills.forEach((skill) => {
        const name = typeof skill === 'string' ? skill : skill.name
        const category = typeof skill === 'string' ? 'Other' : skill.category || 'Other'
        if (!currentResume.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
          addSkill({
            name,
            category,
            proficiency: 'intermediate',
          })
        }
      })
      addToast({ title: `Added ${skills.length} suggested skills`, variant: 'success' })
    } catch {
      addToast({ title: 'Failed to suggest skills', variant: 'error' })
    } finally {
      setIsSuggesting(false)
    }
  }

  const groupedSkills = currentResume.skills.reduce(
    (acc, skill) => {
      if (!acc[skill.category]) acc[skill.category] = []
      acc[skill.category].push(skill)
      return acc
    },
    {} as Record<string, Skill[]>
  )

  const filteredSuggestions =
    inputValue.length > 0
      ? (COMMON_SKILLS[selectedCategory] || []).filter(
          (s) =>
            s.toLowerCase().includes(inputValue.toLowerCase()) &&
            !currentResume.skills.some((sk) => sk.name.toLowerCase() === s.toLowerCase())
        )
      : []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Wrench className="h-5 w-5" />
          Skills
        </h3>
        <Button
          onClick={handleAISuggest}
          disabled={isSuggesting}
          variant="magenta"
          size="sm"
          className="gap-2"
        >
          {isSuggesting ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          AI Suggest Skills
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </label>
              <div className="flex flex-wrap gap-2">
                {SKILL_CATEGORIES.map((cat) => (
                  <Badge
                    key={cat}
                    variant={selectedCategory === cat ? 'default' : 'secondary'}
                    className="cursor-pointer transition-colors"
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {CATEGORY_ICONS[cat] && (
                      <span className="mr-1">{CATEGORY_ICONS[cat]}</span>
                    )}
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Proficiency
              </label>
              <div className="flex gap-2">
                {PROFICIENCY_LEVELS.map((level) => (
                  <Badge
                    key={level}
                    variant={selectedProficiency === level ? 'default' : 'secondary'}
                    className="cursor-pointer capitalize transition-colors"
                    onClick={() => setSelectedProficiency(level)}
                  >
                    {level}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value)
                  setShowSuggestions(true)
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={handleKeyDown}
                placeholder="Type a skill and press Enter..."
                className="flex-1"
              />
              <Button
                onClick={() => handleAddSkill(inputValue)}
                disabled={!inputValue.trim()}
                size="icon"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                {filteredSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      handleAddSkill(suggestion)
                      setShowSuggestions(false)
                    }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {Object.keys(groupedSkills).length > 0 && (
        <div className="space-y-4">
          {Object.entries(groupedSkills).map(([category, skills]) => (
            <Card key={category}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                  {category}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <Badge
                      key={skill.id}
                      variant="secondary"
                      className="gap-1.5 py-1.5 px-3 text-sm"
                    >
                      <span>{skill.name}</span>
                      <span className="text-[10px] text-gray-400 capitalize">
                        {skill.proficiency}
                      </span>
                      <button
                        onClick={() => removeSkill(skill.id)}
                        className="ml-0.5 rounded-full p-0.5 hover:bg-gray-200 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {currentResume.skills.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Wrench className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500">No skills added yet. Start typing above to add skills.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
