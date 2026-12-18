'use client'

import * as React from 'react'
import { Resume, ResumeTheme } from '@/types'
import { Mail, Phone, MapPin, Globe } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/ui/icons'

interface TemplateProps {
  resume: Resume
  theme: ResumeTheme
  scale?: number
  fluid?: boolean
}

const formatDate = (date: string) => {
  if (!date) return ''
  const [year, month] = date.split('-')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[parseInt(month, 10) - 1]} ${year}`
}

export function TechTemplate({ resume, theme, scale = 1, fluid = false }: TemplateProps) {
  const { personal_info, summary, experience, education, skills, projects, certifications } = resume

  const fullName = React.useMemo(
    () => [personal_info.first_name, personal_info.last_name].filter(Boolean).join(' '),
    [personal_info.first_name, personal_info.last_name]
  )

  const groupedSkills = React.useMemo(() => {
    return skills.reduce(
      (acc, skill) => {
        if (!acc[skill.category]) acc[skill.category] = []
        acc[skill.category].push(skill)
        return acc
      },
      {} as Record<string, typeof skills>
    )
  }, [skills])

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <h2
      style={{
        fontSize: 11 * scale,
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: `${2 * scale}px`,
        color: '#ffffff',
        backgroundColor: '#1F2937',
        padding: `${6 * scale}px ${10 * scale}px`,
        marginBottom: 10 * scale,
        fontFamily: 'monospace',
      }}
    >
      {children}
    </h2>
  )

  return (
    <div
      style={{
        width: fluid ? '100%' : `${210}mm`,
        minHeight: fluid ? 'auto' : `${297}mm`,
        fontFamily: theme.fontFamily,
        fontSize: theme.fontSize * scale,
        lineHeight: `${1.5 * scale}`,
        padding: fluid ? `${20 * scale}px` : `${20}mm`,
        backgroundColor: '#ffffff',
      }}
      id="resume-preview"
    >
      {/* Dark header with monospace accent */}
      <div style={{ backgroundColor: '#111827', color: '#ffffff', padding: `${20 * scale}px`, marginBottom: 20 * scale, marginLeft: `${-20 * scale}px`, marginRight: `${-20 * scale}px`, marginTop: `${-20 * scale}px` }}>
        {fullName && (
          <h1 style={{ fontSize: 24 * scale, fontWeight: 700, fontFamily: 'monospace' }}>{fullName}</h1>
        )}
        {personal_info.professional_title && (
          <p style={{ fontSize: 13 * scale, color: '#10B981', marginTop: 4 * scale, fontFamily: 'monospace' }}>{'> '}{personal_info.professional_title}</p>
        )}
        <div style={{ marginTop: 12 * scale, display: 'flex', flexWrap: 'wrap', gap: 16 * scale, fontSize: 10 * scale, color: '#9CA3AF', fontFamily: 'monospace' }}>
          {personal_info.email && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Mail style={{ width: 12, height: 12 }} /> {personal_info.email}</span>
          )}
          {personal_info.phone && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Phone style={{ width: 12, height: 12 }} /> {personal_info.phone}</span>
          )}
          {personal_info.location && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin style={{ width: 12, height: 12 }} /> {personal_info.location}</span>
          )}
          {personal_info.linkedin_url && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><LinkedinIcon style={{ width: 12, height: 12 }} /> {personal_info.linkedin_url}</span>
          )}
          {personal_info.github_url && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><GithubIcon style={{ width: 12, height: 12 }} /> {personal_info.github_url}</span>
          )}
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>// ABOUT</SectionTitle>
          <p style={{ fontSize: 11 * scale, color: '#374151', whiteSpace: 'pre-line' }}>{summary}</p>
        </section>
      )}

      {/* Skills in monospace style */}
      {skills.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>// TECH_STACK</SectionTitle>
          <div style={{ backgroundColor: '#F9FAFB', padding: `${10 * scale}px`, borderRadius: 4, fontFamily: 'monospace' }}>
            {Object.entries(groupedSkills).map(([category, catSkills]) => (
              <div key={category} style={{ marginBottom: 6 * scale }}>
                <span style={{ fontSize: 10 * scale, color: '#6B7280' }}>{category.toLowerCase().replace(/\s+/g, '_')}: </span>
                <span style={{ fontSize: 10 * scale, color: '#111827' }}>[{catSkills.map((s) => `"${s.name}"`).join(', ')}]</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects as cards */}
      {projects.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>// PROJECTS</SectionTitle>
          <div>
            {projects.map((project) => (
              <div key={project.id} style={{ marginBottom: 12 * scale, padding: `${10 * scale}px`, border: `1px solid #E5E7EB`, borderRadius: 4, borderLeft: `3px solid #10B981` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 12 * scale, fontWeight: 700, color: '#111827', fontFamily: 'monospace' }}>{project.name}</span>
                  <div style={{ display: 'flex', gap: 8, fontSize: 9 * scale, color: '#10B981' }}>
                    {project.github_url && <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}><GithubIcon style={{ width: 10, height: 10 }} /> src</span>}
                    {project.url && <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}><Globe style={{ width: 10, height: 10 }} /> demo</span>}
                  </div>
                </div>
                {project.description && (
                  <p style={{ marginTop: 4 * scale, fontSize: 10 * scale, color: '#4B5563' }}>{project.description}</p>
                )}
                {project.technologies.length > 0 && (
                  <div style={{ marginTop: 6 * scale, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {project.technologies.map((tech, i) => (
                      <span key={i} style={{ fontSize: 8 * scale, backgroundColor: '#111827', color: '#10B981', padding: `${2 * scale}px ${6 * scale}px`, borderRadius: 2, fontFamily: 'monospace' }}>
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
                {project.highlights.length > 0 && (
                  <ul style={{ marginTop: 6 * scale, paddingLeft: 16 * scale, listStyleType: 'disc' }}>
                    {project.highlights.filter(Boolean).map((h, i) => (
                      <li key={i} style={{ fontSize: 9 * scale, color: '#4B5563', marginBottom: 2 * scale }}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>// EXPERIENCE</SectionTitle>
          <div>
            {experience.map((exp) => (
              <div key={exp.id} style={{ marginBottom: 12 * scale }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <span style={{ fontSize: 12 * scale, fontWeight: 600, color: '#000000', fontFamily: 'monospace' }}>{exp.position}</span>
                    {exp.company && (
                      <span style={{ fontSize: 11 * scale, color: '#4B5563' }}> @ {exp.company}</span>
                    )}
                  </div>
                  <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0, fontFamily: 'monospace' }}>
                    {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date || '')}
                  </span>
                </div>
                {exp.highlights.length > 0 && (
                  <ul style={{ marginTop: 4 * scale, paddingLeft: 16 * scale, listStyleType: 'none' }}>
                    {exp.highlights.filter(Boolean).map((h, i) => (
                      <li key={i} style={{ fontSize: 10 * scale, color: '#4B5563', marginBottom: 2 * scale }}>
                        <span style={{ color: '#10B981', marginRight: 8 }}>+</span>{h}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>// EDUCATION</SectionTitle>
          <div>
            {education.map((edu) => (
              <div key={edu.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 * scale }}>
                <div>
                  <span style={{ fontSize: 11 * scale, fontWeight: 600, color: '#000000' }}>
                    {edu.degree}{edu.field_of_study && ` in ${edu.field_of_study}`}
                  </span>
                  {edu.institution && (
                    <span style={{ fontSize: 10 * scale, color: '#4B5563' }}> - {edu.institution}</span>
                  )}
                </div>
                <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0, fontFamily: 'monospace' }}>
                  {formatDate(edu.start_date)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>// CERTIFICATIONS</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {certifications.map((cert) => (
              <div key={cert.id} style={{ fontSize: 10 * scale, padding: `${6 * scale}px`, backgroundColor: '#F9FAFB', borderRadius: 4 }}>
                <span style={{ fontWeight: 600, color: '#111827', fontFamily: 'monospace' }}>{cert.name}</span>
                <span style={{ color: '#6B7280' }}> - {cert.issuer}</span>
                <span style={{ color: '#9CA3AF', display: 'block', fontSize: 9 * scale }}>{formatDate(cert.date_obtained)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
