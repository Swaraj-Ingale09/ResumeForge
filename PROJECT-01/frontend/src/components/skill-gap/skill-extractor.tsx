'use client'

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Upload, FileText, Loader2, Sparkles, X, Check } from 'lucide-react'
import { useSkillGapStore } from '@/stores/skill-gap-store'
import type { ExtractedSkill } from '@/lib/skill-gap-api'

export function SkillExtractor() {
  const {
    extractedSkills,
    currentSkills,
    isExtracting,
    addCurrentSkill,
    removeCurrentSkill,
    extractFromResume,
    extractFromJD,
  } = useSkillGapStore()

  const [resumeText, setResumeText] = React.useState('')
  const [jdText, setJdText] = React.useState('')
  const [activeTab, setActiveTab] = React.useState<'resume' | 'jd'>('resume')

  const handleExtract = async () => {
    if (activeTab === 'resume' && resumeText.trim()) {
      await extractFromResume(resumeText)
    } else if (activeTab === 'jd' && jdText.trim()) {
      await extractFromJD(jdText)
    }
  }

  const addExtractedSkill = (skill: ExtractedSkill) => {
    addCurrentSkill({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency,
      source: activeTab,
    })
  }

  const addAllExtracted = () => {
    extractedSkills.forEach((skill) => {
      addCurrentSkill({
        name: skill.name,
        category: skill.category,
        proficiency: skill.proficiency,
        source: activeTab,
      })
    })
  }

  const isSkillAdded = (name: string) =>
    currentSkills.some((s) => s.name.toLowerCase() === name.toLowerCase())

  const confidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600'
    if (confidence >= 0.6) return 'text-yellow-600'
    return 'text-gray-500'
  }

  const proficiencyBadge = (p: string) => {
    const map: Record<string, string> = {
      beginner: 'bg-blue-100 text-blue-700',
      intermediate: 'bg-yellow-100 text-yellow-700',
      advanced: 'bg-orange-100 text-orange-700',
      expert: 'bg-green-100 text-green-700',
    }
    return map[p] || 'bg-gray-100 text-gray-700'
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-purple-500" />
          AI Skill Extractor
        </CardTitle>
        <p className="text-sm text-gray-500">
          Paste your resume or a job description and let AI extract all skills automatically.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'resume' | 'jd')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="resume" className="gap-2">
              <FileText className="h-4 w-4" />
              From Resume
            </TabsTrigger>
            <TabsTrigger value="jd" className="gap-2">
              <Upload className="h-4 w-4" />
              From Job Description
            </TabsTrigger>
          </TabsList>

          <TabsContent value="resume" className="space-y-3">
            <Textarea
              placeholder="Paste your resume content here...&#10;&#10;The AI will extract all skills, infer proficiency levels, and categorize them automatically."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={8}
              className="font-mono text-sm"
            />
          </TabsContent>

          <TabsContent value="jd" className="space-y-3">
            <Textarea
              placeholder="Paste a job description here...&#10;&#10;The AI will extract required skills, importance levels, and skill categories."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              rows={8}
              className="font-mono text-sm"
            />
          </TabsContent>
        </Tabs>

        <Button
          onClick={handleExtract}
          disabled={isExtracting || (activeTab === 'resume' ? !resumeText.trim() : !jdText.trim())}
          className="w-full gap-2"
        >
          {isExtracting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Extracting Skills with AI...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Extract Skills
            </>
          )}
        </Button>

        {extractedSkills.length > 0 && (
          <div className="space-y-3 rounded-lg border border-purple-200 bg-purple-50/50 p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-purple-700">
                AI Found {extractedSkills.length} Skills
              </h4>
              <Button variant="outline" size="sm" onClick={addAllExtracted}>
                Add All
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {extractedSkills.map((skill) => {
                const added = isSkillAdded(skill.name)
                return (
                  <div
                    key={skill.name}
                    className="flex items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 text-sm transition-all hover:shadow-sm"
                  >
                    <span className="font-medium">{skill.name}</span>
                    <span className={`text-xs ${confidenceColor(skill.confidence)}`}>
                      {Math.round(skill.confidence * 100)}%
                    </span>
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${proficiencyBadge(skill.proficiency)}`}>
                      {skill.proficiency}
                    </span>
                    {added ? (
                      <Check className="h-3 w-3 text-green-500" />
                    ) : (
                      <button
                        onClick={() => addExtractedSkill(skill)}
                        className="ml-1 rounded-full p-0.5 hover:bg-purple-100"
                      >
                        <span className="text-purple-600 text-xs">+Add</span>
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
