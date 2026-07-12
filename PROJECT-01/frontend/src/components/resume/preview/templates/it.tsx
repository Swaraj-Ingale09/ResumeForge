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

export function ITTemplate({ resume, theme, scale = 1, fluid = false }: TemplateProps) {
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
        fontSize: 12 * scale,
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: `${1 * scale}px`,
        color: '#ffffff',
        backgroundColor: theme.primaryColor,
        padding: `${6 * scale}px ${10 * scale}px`,
        marginBottom: 10 * scale,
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
      {/* Dark header */}
      <div style={{ backgroundColor: theme.primaryColor, color: '#ffffff', padding: `${20 * scale}px`, marginBottom: 20 * scale, marginLeft: `${-20 * scale}px`, marginRight: `${-20 * scale}px`, marginTop: `${-20 * scale}px` }}>
        {fullName && (
          <h1 style={{ fontSize: 26 * scale, fontWeight: 700 }}>{fullName}</h1>
        )}
        {personal_info.professional_title && (
          <p style={{ fontSize: 14 * scale, color: 'rgba(255,255,255,0.8)', marginTop: 4 * scale }}>{personal_info.professional_title}</p>
        )}
        <div style={{ marginTop: 12 * scale, display: 'flex', flexWrap: 'wrap', gap: 16 * scale, fontSize: 10 * scale, color: 'rgba(255,255,255,0.9)' }}>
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

      {/* Skills first - prominent */}
      {skills.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Technical Skills</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px 24px' }}>
            {Object.entries(groupedSkills).map(([category, catSkills]) => (
              <div key={category}>
                <span style={{ fontSize: 10 * scale, fontWeight: 700, color: theme.primaryColor }}>{category}:</span>{' '}
                <span style={{ fontSize: 10 * scale, color: '#374151' }}>{catSkills.map((s) => s.name).join(', ')}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Summary */}
      {summary && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Profile</SectionTitle>
          <p style={{ fontSize: 11 * scale, color: '#374151', whiteSpace: 'pre-line' }}>{summary}</p>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Experience</SectionTitle>
          <div>
            {experience.map((exp) => (
              <div key={exp.id} style={{ marginBottom: 14 * scale }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <span style={{ fontSize: 12 * scale, fontWeight: 600, color: '#000000' }}>{exp.position}</span>
                    {exp.company && (
                      <span style={{ fontSize: 11 * scale, color: '#4B5563' }}> | {exp.company}</span>
                    )}
                  </div>
                  <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                    {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date || '')}
                  </span>
                </div>
                {exp.highlights.length > 0 && (
                  <ul style={{ marginTop: 4 * scale, paddingLeft: 16 * scale, listStyleType: 'disc' }}>
                    {exp.highlights.filter(Boolean).map((h, i) => (
                      <li key={i} style={{ fontSize: 10 * scale, color: '#4B5563', marginBottom: 2 * scale }}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects with GitHub links */}
      {projects.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Projects</SectionTitle>
          <div>
            {projects.map((project) => (
              <div key={project.id} style={{ marginBottom: 12 * scale, padding: `${8 * scale}px`, backgroundColor: '#F9FAFB', borderLeft: `3px solid ${theme.primaryColor}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 12 * scale, fontWeight: 600, color: '#000000' }}>{project.name}</span>
                  <div style={{ display: 'flex', gap: 8, fontSize: 9 * scale, color: theme.primaryColor }}>
                    {project.github_url && <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}><GithubIcon style={{ width: 10, height: 10 }} /> Code</span>}
                    {project.url && <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}><Globe style={{ width: 10, height: 10 }} /> Live</span>}
                  </div>
                </div>
                {project.description && (
                  <p style={{ marginTop: 4 * scale, fontSize: 10 * scale, color: '#4B5563' }}>{project.description}</p>
                )}
                {project.technologies.length > 0 && (
                  <div style={{ marginTop: 6 * scale, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {project.technologies.map((tech, i) => (
                      <span key={i} style={{ fontSize: 8 * scale, backgroundColor: `${theme.primaryColor}20`, color: theme.primaryColor, padding: `${2 * scale}px ${6 * scale}px`, borderRadius: 2 }}>
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Education</SectionTitle>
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
                <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                  {formatDate(edu.start_date)} - {formatDate(edu.end_date || '')}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Certifications</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {certifications.map((cert) => (
              <div key={cert.id} style={{ fontSize: 10 * scale }}>
                <span style={{ fontWeight: 600, color: '#000000' }}>{cert.name}</span>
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
