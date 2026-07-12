'use client'

import * as React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Monitor, Tablet, Smartphone } from 'lucide-react'

interface Section {
  id: string
  label: string
  content: string
}

interface PortfolioPreviewProps {
  sections: Section[]
  theme: string
}

const themeStyles: Record<string, { bg: string; text: string; accent: string; heading: string }> = {
  minimal: { bg: 'bg-white', text: 'text-gray-700', accent: 'text-black', heading: 'font-light' },
  creative: { bg: 'bg-gradient-to-br from-purple-50 to-pink-50', text: 'text-gray-700', accent: 'text-purple-600', heading: 'font-bold' },
  professional: { bg: 'bg-gray-50', text: 'text-gray-700', accent: 'text-blue-600', heading: 'font-semibold' },
  dark: { bg: 'bg-gray-900', text: 'text-gray-300', accent: 'text-white', heading: 'font-bold' },
}

export function PortfolioPreview({ sections, theme }: PortfolioPreviewProps) {
  const [device, setDevice] = React.useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const styles = themeStyles[theme] || themeStyles.minimal

  const deviceWidths = { desktop: 'w-full', tablet: 'w-[768px]', mobile: 'w-[375px]' }

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b p-3">
        <span className="text-sm font-medium">Preview</span>
        <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
          {(['desktop', 'tablet', 'mobile'] as const).map((d) => (
            <button
              key={d}
              className={`rounded-md p-1.5 transition-colors ${device === d ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
              onClick={() => setDevice(d)}
            >
              {d === 'desktop' && <Monitor className="h-4 w-4" />}
              {d === 'tablet' && <Tablet className="h-4 w-4" />}
              {d === 'mobile' && <Smartphone className="h-4 w-4" />}
            </button>
          ))}
        </div>
      </div>
      <CardContent className="p-0">
        <div className="flex justify-center overflow-auto bg-gray-100 p-4">
          <div
            className={`${deviceWidths[device]} ${styles.bg} rounded-lg shadow-lg overflow-hidden transition-all duration-300`}
          >
            <div className="p-8">
              {/* Hero Section */}
              <div className="mb-8 text-center">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gray-200">
                  <span className={`text-2xl font-bold ${styles.accent}`}>JD</span>
                </div>
                <h1 className={`text-3xl ${styles.heading} ${styles.accent}`}>
                  John Doe
                </h1>
                <p className={`mt-2 ${styles.text}`}>Full Stack Developer</p>
                <div className="mt-4 flex justify-center gap-3">
                  <span className={`text-sm ${styles.text}`}>john@example.com</span>
                  <span className={`text-sm ${styles.text}`}>San Francisco, CA</span>
                </div>
              </div>

              {/* Sections */}
              {sections.map((section) => (
                <div key={section.id} className="mb-6">
                  <h2 className={`mb-3 text-lg ${styles.heading} ${styles.accent} border-b pb-2`}>
                    {section.label}
                  </h2>
                  {section.id === 'about' && (
                    <p className={`text-sm leading-relaxed ${styles.text}`}>
                      {section.content || 'Write something about yourself...'}
                    </p>
                  )}
                  {section.id === 'projects' && (
                    <div className="space-y-3">
                      {[
                        { name: 'Project Alpha', desc: 'A full-stack web application' },
                        { name: 'Project Beta', desc: 'An open source library' },
                      ].map((p) => (
                        <div key={p.name} className="rounded-lg border p-3">
                          <h3 className={`text-sm font-medium ${styles.accent}`}>{p.name}</h3>
                          <p className={`text-xs ${styles.text}`}>{p.desc}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {section.id === 'skills' && (
                    <div className="flex flex-wrap gap-2">
                      {['React', 'TypeScript', 'Node.js', 'Python', 'AWS'].map((skill) => (
                        <span
                          key={skill}
                          className={`rounded-full border px-3 py-1 text-xs ${
                            theme === 'dark'
                              ? 'border-gray-700 text-gray-300'
                              : 'border-gray-300 text-gray-600'
                          }`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                  {section.id === 'experience' && (
                    <div className="space-y-3">
                      <div>
                        <h3 className={`text-sm font-medium ${styles.accent}`}>Senior Developer</h3>
                        <p className={`text-xs ${styles.text}`}>Tech Corp · 2024 - Present</p>
                      </div>
                      <div>
                        <h3 className={`text-sm font-medium ${styles.accent}`}>Developer</h3>
                        <p className={`text-xs ${styles.text}`}>Startup Inc · 2022 - 2024</p>
                      </div>
                    </div>
                  )}
                  {section.id === 'contact' && (
                    <div className="flex gap-3">
                      <span className={`text-sm ${styles.text}`}>GitHub</span>
                      <span className={`text-sm ${styles.text}`}>LinkedIn</span>
                      <span className={`text-sm ${styles.text}`}>Twitter</span>
                    </div>
                  )}
                </div>
              ))}

              <div className={`mt-8 text-center text-xs ${styles.text}`}>
                Built with ResumeForge
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
