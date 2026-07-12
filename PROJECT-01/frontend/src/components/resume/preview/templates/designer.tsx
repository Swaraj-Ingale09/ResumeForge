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

export function DesignerTemplate({ resume, theme, scale = 1, fluid = false }: TemplateProps) {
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

  const accentColor2 = '#F59E0B'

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
      {/* Color block header */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ backgroundColor: theme.primaryColor, padding: `${24 * scale}px ${20 * scale}px ${40 * scale}px` }}>
          {fullName && (
            <h1 style={{ fontSize: 28 * scale, fontWeight: 300, color: '#ffffff', letterSpacing: `${3 * scale}px` }}>
              {fullName.toUpperCase()}
            </h1>
          )}
          {personal_info.professional_title && (
            <p style={{ fontSize: 14 * scale, color: accentColor2, marginTop: 4 * scale, fontWeight: 300 }}>
              {personal_info.professional_title}
            </p>
          )}
        </div>
        {/* Decorative accent bar */}
        <div style={{ height: 6 * scale, background: `linear-gradient(90deg, ${theme.primaryColor}, ${accentColor2})` }} />
      </div>

      {/* Contact bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 * scale, padding: `${12 * scale}px ${20 * scale}px`, backgroundColor: '#F9FAFB', fontSize: 10 * scale, color: '#4B5563' }}>
        {personal_info.email && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Mail style={{ width: 12, height: 12, color: theme.primaryColor }} /> {personal_info.email}</span>
        )}
        {personal_info.phone && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Phone style={{ width: 12, height: 12, color: theme.primaryColor }} /> {personal_info.phone}</span>
        )}
        {personal_info.location && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin style={{ width: 12, height: 12, color: theme.primaryColor }} /> {personal_info.location}</span>
        )}
        {personal_info.linkedin_url && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><LinkedinIcon style={{ width: 12, height: 12, color: theme.primaryColor }} /> {personal_info.linkedin_url}</span>
        )}
        {personal_info.github_url && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><GithubIcon style={{ width: 12, height: 12, color: theme.primaryColor }} /> {personal_info.github_url}</span>
        )}
      </div>

      <div style={{ padding: `${16 * scale}px ${20 * scale}px` }}>
        {/* Summary */}
        {summary && (
          <section style={{ marginBottom: 20 * scale }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 * scale, marginBottom: 8 * scale }}>
              <div style={{ width: 4 * scale, height: 20 * scale, backgroundColor: accentColor2 }} />
              <h2 style={{ fontSize: 14 * scale, fontWeight: 700, color: theme.primaryColor, textTransform: 'uppercase', letterSpacing: `${2 * scale}px` }}>
                About
              </h2>
            </div>
            <p style={{ fontSize: 11 * scale, color: '#374151', whiteSpace: 'pre-line', paddingLeft: 12 * scale }}>{summary}</p>
          </section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <section style={{ marginBottom: 20 * scale }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 * scale, marginBottom: 10 * scale }}>
              <div style={{ width: 4 * scale, height: 20 * scale, backgroundColor: accentColor2 }} />
              <h2 style={{ fontSize: 14 * scale, fontWeight: 700, color: theme.primaryColor, textTransform: 'uppercase', letterSpacing: `${2 * scale}px` }}>
                Experience
              </h2>
            </div>
            <div>
              {experience.map((exp) => (
                <div key={exp.id} style={{ marginBottom: 14 * scale, paddingLeft: 12 * scale, borderLeft: `2px solid ${theme.primaryColor}20` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <div>
                      <span style={{ fontSize: 12 * scale, fontWeight: 600, color: '#000000' }}>{exp.position}</span>
                      {exp.company && (
                        <span style={{ fontSize: 11 * scale, color: accentColor2 }}> at {exp.company}</span>
                      )}
                    </div>
                    <span style={{ fontSize: 9 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                      {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date || '')}
                    </span>
                  </div>
                  {exp.highlights.length > 0 && (
                    <ul style={{ marginTop: 4 * scale, paddingLeft: 14 * scale, listStyleType: 'none' }}>
                      {exp.highlights.filter(Boolean).map((h, i) => (
                        <li key={i} style={{ fontSize: 10 * scale, color: '#4B5563', marginBottom: 2 * scale }}>
                          <span style={{ color: accentColor2, marginRight: 6 }}>&#9654;</span>{h}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills with visual blocks */}
        {skills.length > 0 && (
          <section style={{ marginBottom: 20 * scale }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 * scale, marginBottom: 10 * scale }}>
              <div style={{ width: 4 * scale, height: 20 * scale, backgroundColor: accentColor2 }} />
              <h2 style={{ fontSize: 14 * scale, fontWeight: 700, color: theme.primaryColor, textTransform: 'uppercase', letterSpacing: `${2 * scale}px` }}>
                Skills
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 * scale }}>
              {Object.entries(groupedSkills).map(([category, catSkills]) => (
                <div key={category} style={{ padding: `${8 * scale}px`, backgroundColor: '#F9FAFB', borderRadius: 4 }}>
                  <h4 style={{ fontSize: 9 * scale, fontWeight: 700, color: accentColor2, textTransform: 'uppercase', letterSpacing: `${0.5 * scale}px`, marginBottom: 6 * scale }}>{category}</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {catSkills.map((skill) => (
                      <span
                        key={skill.id}
                        style={{
                          fontSize: 8 * scale,
                          backgroundColor: theme.primaryColor,
                          color: '#ffffff',
                          padding: `${2 * scale}px ${6 * scale}px`,
                          borderRadius: 2,
                        }}
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section style={{ marginBottom: 20 * scale }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 * scale, marginBottom: 10 * scale }}>
              <div style={{ width: 4 * scale, height: 20 * scale, backgroundColor: accentColor2 }} />
              <h2 style={{ fontSize: 14 * scale, fontWeight: 700, color: theme.primaryColor, textTransform: 'uppercase', letterSpacing: `${2 * scale}px` }}>
                Projects
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 * scale }}>
              {projects.map((project) => (
                <div key={project.id} style={{ padding: `${8 * scale}px`, border: `1px solid #E5E7EB`, borderRadius: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontSize: 11 * scale, fontWeight: 600, color: '#000000' }}>{project.name}</span>
                  </div>
                  {project.description && (
                    <p style={{ marginTop: 4 * scale, fontSize: 9 * scale, color: '#4B5563' }}>{project.description}</p>
                  )}
                  {project.technologies.length > 0 && (
                    <div style={{ marginTop: 4 * scale, display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                      {project.technologies.slice(0, 4).map((tech, i) => (
                        <span key={i} style={{ fontSize: 7 * scale, backgroundColor: `${accentColor2}20`, color: accentColor2, padding: `${1 * scale}px ${4 * scale}px`, borderRadius: 2 }}>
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
          <section style={{ marginBottom: 20 * scale }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 * scale, marginBottom: 8 * scale }}>
              <div style={{ width: 4 * scale, height: 20 * scale, backgroundColor: accentColor2 }} />
              <h2 style={{ fontSize: 14 * scale, fontWeight: 700, color: theme.primaryColor, textTransform: 'uppercase', letterSpacing: `${2 * scale}px` }}>
                Education
              </h2>
            </div>
            <div style={{ paddingLeft: 12 * scale }}>
              {education.map((edu) => (
                <div key={edu.id} style={{ marginBottom: 6 * scale }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontSize: 11 * scale, fontWeight: 600, color: '#000000' }}>
                      {edu.degree}{edu.field_of_study && ` in ${edu.field_of_study}`}
                    </span>
                    <span style={{ fontSize: 9 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                      {formatDate(edu.start_date)} - {formatDate(edu.end_date || '')}
                    </span>
                  </div>
                  {edu.institution && (
                    <p style={{ fontSize: 10 * scale, color: '#6B7280' }}>{edu.institution}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications */}
        {certifications.length > 0 && (
          <section style={{ marginBottom: 20 * scale }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 * scale, marginBottom: 8 * scale }}>
              <div style={{ width: 4 * scale, height: 20 * scale, backgroundColor: accentColor2 }} />
              <h2 style={{ fontSize: 14 * scale, fontWeight: 700, color: theme.primaryColor, textTransform: 'uppercase', letterSpacing: `${2 * scale}px` }}>
                Certifications
              </h2>
            </div>
            <div style={{ paddingLeft: 12 * scale }}>
              {certifications.map((cert) => (
                <div key={cert.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 * scale }}>
                  <span style={{ fontSize: 10 * scale, color: '#000000' }}>
                    {cert.name} <span style={{ color: '#6B7280' }}>- {cert.issuer}</span>
                  </span>
                  <span style={{ fontSize: 9 * scale, color: '#9CA3AF', flexShrink: 0 }}>{formatDate(cert.date_obtained)}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
