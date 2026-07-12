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

export function SimpleTemplate({ resume, theme, scale = 1, fluid = false }: TemplateProps) {
  const { personal_info, summary, experience, education, skills, projects, certifications } = resume

  const fullName = React.useMemo(
    () => [personal_info.first_name, personal_info.last_name].filter(Boolean).join(' '),
    [personal_info.first_name, personal_info.last_name]
  )

  const contactItems = React.useMemo(() => {
    const items: { icon: React.ReactNode; text: string }[] = []
    if (personal_info.email) items.push({ icon: <Mail style={{ width: 11, height: 11 }} />, text: personal_info.email })
    if (personal_info.phone) items.push({ icon: <Phone style={{ width: 11, height: 11 }} />, text: personal_info.phone })
    if (personal_info.location) items.push({ icon: <MapPin style={{ width: 11, height: 11 }} />, text: personal_info.location })
    if (personal_info.website_url) items.push({ icon: <Globe style={{ width: 11, height: 11 }} />, text: personal_info.website_url })
    if (personal_info.linkedin_url) items.push({ icon: <LinkedinIcon style={{ width: 11, height: 11 }} />, text: personal_info.linkedin_url })
    if (personal_info.github_url) items.push({ icon: <GithubIcon style={{ width: 11, height: 11 }} />, text: personal_info.github_url })
    return items
  }, [personal_info])

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <h2
      style={{
        fontSize: 11 * scale,
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: `${1 * scale}px`,
        color: '#374151',
        marginBottom: 6 * scale,
        paddingBottom: 4 * scale,
        borderBottom: `1px solid #E5E7EB`,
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
        color: '#000000',
      }}
      id="resume-preview"
    >
      {/* Header */}
      <div style={{ marginBottom: 16 * scale }}>
        {fullName && (
          <h1 style={{ fontSize: 20 * scale, fontWeight: 600, color: '#000000' }}>{fullName}</h1>
        )}
        {personal_info.professional_title && (
          <p style={{ fontSize: 12 * scale, color: '#6B7280', marginTop: 2 * scale }}>{personal_info.professional_title}</p>
        )}
        {contactItems.length > 0 && (
          <div style={{ marginTop: 6 * scale, display: 'flex', flexWrap: 'wrap', gap: 12 * scale, fontSize: 10 * scale, color: '#6B7280' }}>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {item.icon}
                {item.text}
              </span>
            ))}
          </div>
        )}
      </div>

      <div style={{ height: 1, backgroundColor: '#000000', marginBottom: 16 * scale }} />

      {/* Summary */}
      {summary && (
        <section style={{ marginBottom: 14 * scale }}>
          <SectionTitle>Summary</SectionTitle>
          <p style={{ fontSize: 11 * scale, color: '#374151', whiteSpace: 'pre-line' }}>{summary}</p>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section style={{ marginBottom: 14 * scale }}>
          <SectionTitle>Experience</SectionTitle>
          <div>
            {experience.map((exp) => (
              <div key={exp.id} style={{ marginBottom: 10 * scale }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <span style={{ fontSize: 11 * scale, fontWeight: 600 }}>{exp.position}</span>
                    {exp.company && (
                      <span style={{ fontSize: 11 * scale, color: '#4B5563' }}> - {exp.company}</span>
                    )}
                  </div>
                  <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                    {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date || '')}
                  </span>
                </div>
                {exp.description && (
                  <p style={{ marginTop: 2 * scale, fontSize: 10 * scale, color: '#4B5563' }}>{exp.description}</p>
                )}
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

      {/* Education */}
      {education.length > 0 && (
        <section style={{ marginBottom: 14 * scale }}>
          <SectionTitle>Education</SectionTitle>
          <div>
            {education.map((edu) => (
              <div key={edu.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 * scale }}>
                <div>
                  <span style={{ fontSize: 11 * scale, fontWeight: 600 }}>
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

      {/* Skills */}
      {skills.length > 0 && (
        <section style={{ marginBottom: 14 * scale }}>
          <SectionTitle>Skills</SectionTitle>
          <p style={{ fontSize: 10 * scale, color: '#374151' }}>{skills.map((s) => s.name).join(', ')}</p>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section style={{ marginBottom: 14 * scale }}>
          <SectionTitle>Projects</SectionTitle>
          <div>
            {projects.map((project) => (
              <div key={project.id} style={{ marginBottom: 8 * scale }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 11 * scale, fontWeight: 600 }}>{project.name}</span>
                  <div style={{ display: 'flex', gap: 8, fontSize: 9 * scale, color: '#9CA3AF' }}>
                    {project.url && <span>{project.url}</span>}
                    {project.github_url && <span>{project.github_url}</span>}
                  </div>
                </div>
                {project.description && (
                  <p style={{ marginTop: 2 * scale, fontSize: 10 * scale, color: '#4B5563' }}>{project.description}</p>
                )}
                {project.technologies.length > 0 && (
                  <p style={{ marginTop: 2 * scale, fontSize: 9 * scale, color: '#6B7280' }}>
                    {project.technologies.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <section style={{ marginBottom: 14 * scale }}>
          <SectionTitle>Certifications</SectionTitle>
          <div>
            {certifications.map((cert) => (
              <div key={cert.id} style={{ fontSize: 10 * scale, marginBottom: 4 * scale }}>
                <span style={{ fontWeight: 600 }}>{cert.name}</span>
                <span style={{ color: '#6B7280' }}> - {cert.issuer}</span>
                <span style={{ color: '#9CA3AF' }}> ({formatDate(cert.date_obtained)})</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
