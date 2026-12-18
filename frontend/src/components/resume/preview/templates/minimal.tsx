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

export function MinimalTemplate({ resume, theme, scale = 1, fluid = false }: TemplateProps) {
  const { personal_info, summary, experience, education, skills, projects, certifications } = resume

  const fullName = React.useMemo(
    () => [personal_info.first_name, personal_info.last_name].filter(Boolean).join(' '),
    [personal_info.first_name, personal_info.last_name]
  )

  const contactItems = React.useMemo(() => {
    const items: { icon: React.ReactNode; text: string }[] = []
    if (personal_info.email) items.push({ icon: <Mail style={{ width: 12, height: 12 }} />, text: personal_info.email })
    if (personal_info.phone) items.push({ icon: <Phone style={{ width: 12, height: 12 }} />, text: personal_info.phone })
    if (personal_info.location) items.push({ icon: <MapPin style={{ width: 12, height: 12 }} />, text: personal_info.location })
    if (personal_info.website_url) items.push({ icon: <Globe style={{ width: 12, height: 12 }} />, text: personal_info.website_url })
    if (personal_info.linkedin_url) items.push({ icon: <LinkedinIcon style={{ width: 12, height: 12 }} />, text: personal_info.linkedin_url })
    if (personal_info.github_url) items.push({ icon: <GithubIcon style={{ width: 12, height: 12 }} />, text: personal_info.github_url })
    return items
  }, [personal_info])

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <h2
      style={{
        fontSize: 11 * scale,
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: `${3 * scale}px`,
        color: '#9CA3AF',
        marginBottom: 12 * scale,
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
        lineHeight: `${1.6 * scale}`,
        padding: fluid ? `${25 * scale}px` : `${25}mm`,
        backgroundColor: '#ffffff',
      }}
      id="resume-preview"
    >
      {/* Header */}
      <div style={{ marginBottom: 32 * scale }}>
        {fullName && (
          <h1 style={{ fontSize: 32 * scale, fontWeight: 300, color: '#000000', letterSpacing: `${2 * scale}px` }}>
            {fullName.toUpperCase()}
          </h1>
        )}
        {personal_info.professional_title && (
          <p style={{ fontSize: 12 * scale, color: '#9CA3AF', letterSpacing: `${1 * scale}px`, marginTop: 8 * scale }}>
            {personal_info.professional_title.toUpperCase()}
          </p>
        )}
        {contactItems.length > 0 && (
          <div style={{ marginTop: 16 * scale, display: 'flex', flexWrap: 'wrap', gap: 24 * scale, fontSize: 10 * scale, color: '#9CA3AF' }}>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {item.icon}
                {item.text}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Thin line separator */}
      <div style={{ height: 1, backgroundColor: '#F3F4F6', marginBottom: 24 * scale }} />

      {/* Summary */}
      {summary && (
        <section style={{ marginBottom: 24 * scale }}>
          <SectionTitle>About</SectionTitle>
          <p style={{ fontSize: 12 * scale, color: '#4B5563', whiteSpace: 'pre-line' }}>{summary}</p>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section style={{ marginBottom: 24 * scale }}>
          <SectionTitle>Experience</SectionTitle>
          <div>
            {experience.map((exp) => (
              <div key={exp.id} style={{ marginBottom: 20 * scale }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 13 * scale, fontWeight: 500, color: '#000000' }}>{exp.position}</span>
                  <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                    {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date || '')}
                  </span>
                </div>
                {exp.company && (
                  <p style={{ fontSize: 11 * scale, color: '#6B7280' }}>{exp.company}</p>
                )}
                {exp.highlights.length > 0 && (
                  <ul style={{ marginTop: 8 * scale, paddingLeft: 0, listStyleType: 'none' }}>
                    {exp.highlights.filter(Boolean).map((h, i) => (
                      <li key={i} style={{ fontSize: 11 * scale, color: '#4B5563', marginBottom: 4 * scale, paddingLeft: 12 * scale, position: 'relative' }}>
                        <span style={{ position: 'absolute', left: 0, color: '#D1D5DB' }}>-</span>
                        {h}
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
        <section style={{ marginBottom: 24 * scale }}>
          <SectionTitle>Education</SectionTitle>
          <div>
            {education.map((edu) => (
              <div key={edu.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 * scale }}>
                <div>
                  <span style={{ fontSize: 12 * scale, fontWeight: 500, color: '#000000' }}>
                    {edu.degree}{edu.field_of_study && ` in ${edu.field_of_study}`}
                  </span>
                  <span style={{ fontSize: 11 * scale, color: '#9CA3AF' }}> &mdash; {edu.institution}</span>
                </div>
                <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0 }}>{formatDate(edu.start_date)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section style={{ marginBottom: 24 * scale }}>
          <SectionTitle>Skills</SectionTitle>
          <p style={{ fontSize: 11 * scale, color: '#4B5563' }}>
            {skills.map((s) => s.name).join(' \u00b7 ')}
          </p>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section style={{ marginBottom: 24 * scale }}>
          <SectionTitle>Projects</SectionTitle>
          <div>
            {projects.map((project) => (
              <div key={project.id} style={{ marginBottom: 12 * scale }}>
                <span style={{ fontSize: 12 * scale, fontWeight: 500, color: '#000000' }}>{project.name}</span>
                {project.description && (
                  <p style={{ marginTop: 2 * scale, fontSize: 11 * scale, color: '#4B5563' }}>{project.description}</p>
                )}
                {project.technologies.length > 0 && (
                  <p style={{ marginTop: 2 * scale, fontSize: 10 * scale, color: '#9CA3AF' }}>
                    {project.technologies.join(' \u00b7 ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <section style={{ marginBottom: 24 * scale }}>
          <SectionTitle>Certifications</SectionTitle>
          <div>
            {certifications.map((cert) => (
              <div key={cert.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 * scale }}>
                <span style={{ fontSize: 12 * scale, color: '#000000' }}>
                  {cert.name} <span style={{ color: '#9CA3AF' }}>- {cert.issuer}</span>
                </span>
                <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0 }}>{formatDate(cert.date_obtained)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
