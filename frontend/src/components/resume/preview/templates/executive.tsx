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

export function ExecutiveTemplate({ resume, theme, scale = 1, fluid = false }: TemplateProps) {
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
        fontSize: 13 * scale,
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: `${1.5 * scale}px`,
        color: theme.primaryColor,
        borderBottom: `1px solid ${theme.primaryColor}`,
        paddingBottom: theme.spacing * scale,
        marginBottom: 10 * scale,
        fontFamily: 'Georgia, serif',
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
        fontFamily: 'Georgia, serif',
        fontSize: theme.fontSize * scale,
        lineHeight: `${1.5 * scale}`,
        padding: fluid ? `${22 * scale}px` : `${22}mm`,
        backgroundColor: '#ffffff',
      }}
      id="resume-preview"
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 24 * scale }}>
        {fullName && (
          <h1 style={{ fontSize: 26 * scale, fontWeight: 700, color: theme.primaryColor }}>
            {fullName}
          </h1>
        )}
        {personal_info.professional_title && (
          <p style={{ fontSize: 13 * scale, color: '#6B7280', marginTop: 4 * scale, fontFamily: 'Georgia, serif' }}>
            {personal_info.professional_title}
          </p>
        )}
        {contactItems.length > 0 && (
          <div style={{ marginTop: 12 * scale, display: 'flex', justifyContent: 'center', gap: 16 * scale, fontSize: 10 * scale, color: '#9CA3AF' }}>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {item.icon}
                {item.text}
              </span>
            ))}
          </div>
        )}
        <div style={{ margin: '16px auto 0', height: 1, width: '50%', backgroundColor: '#D1D5DB' }} />
      </div>

      {/* Summary */}
      {summary && (
        <section style={{ marginBottom: 20 * scale }}>
          <SectionTitle>Executive Summary</SectionTitle>
          <p style={{ fontSize: 12 * scale, color: '#374151', whiteSpace: 'pre-line' }}>{summary}</p>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section style={{ marginBottom: 20 * scale }}>
          <SectionTitle>Leadership Experience</SectionTitle>
          <div>
            {experience.map((exp) => (
              <div key={exp.id} style={{ marginBottom: 16 * scale }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <span style={{ fontSize: 13 * scale, fontWeight: 700, color: '#000000' }}>{exp.position}</span>
                    {exp.company && (
                      <span style={{ fontSize: 12 * scale, color: '#4B5563' }}> &bull; {exp.company}</span>
                    )}
                  </div>
                  <span style={{ fontSize: 11 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                    {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date || '')}
                  </span>
                </div>
                {exp.highlights.length > 0 && (
                  <ul style={{ marginTop: 4 * scale, paddingLeft: 16 * scale, listStyleType: 'none' }}>
                    {exp.highlights.filter(Boolean).map((h, i) => (
                      <li key={i} style={{ fontSize: 11 * scale, color: '#4B5563', marginBottom: 2 * scale }}>
                        <span style={{ marginRight: 8, color: '#9CA3AF' }}>&bull;</span>{h}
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
        <section style={{ marginBottom: 20 * scale }}>
          <SectionTitle>Education</SectionTitle>
          <div>
            {education.map((edu) => (
              <div key={edu.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 * scale }}>
                <div>
                  <span style={{ fontSize: 12 * scale, fontWeight: 700, color: '#000000' }}>
                    {edu.degree}{edu.field_of_study && ` in ${edu.field_of_study}`}
                  </span>
                  <span style={{ fontSize: 11 * scale, color: '#6B7280' }}> &bull; {edu.institution}</span>
                </div>
                <span style={{ fontSize: 11 * scale, color: '#9CA3AF', flexShrink: 0 }}>{formatDate(edu.start_date)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section style={{ marginBottom: 20 * scale }}>
          <SectionTitle>Core Competencies</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {skills.map((skill) => (
              <div
                key={skill.id}
                style={{
                  border: `1px solid #E5E7EB`,
                  padding: `${4 * scale}px ${8 * scale}px`,
                  textAlign: 'center',
                  fontSize: 10 * scale,
                  color: '#4B5563',
                }}
              >
                {skill.name}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section style={{ marginBottom: 20 * scale }}>
          <SectionTitle>Key Projects</SectionTitle>
          <div>
            {projects.map((project) => (
              <div key={project.id} style={{ marginBottom: 8 * scale }}>
                <span style={{ fontSize: 12 * scale, fontWeight: 700, color: '#000000' }}>{project.name}</span>
                {project.description && (
                  <span style={{ fontSize: 11 * scale, color: '#4B5563' }}> &mdash; {project.description}</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <section style={{ marginBottom: 20 * scale }}>
          <SectionTitle>Certifications</SectionTitle>
          <div>
            {certifications.map((cert) => (
              <div key={cert.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 * scale }}>
                <span style={{ fontSize: 12 * scale, color: '#000000' }}>
                  {cert.name} <span style={{ color: '#6B7280' }}>- {cert.issuer}</span>
                </span>
                <span style={{ fontSize: 11 * scale, color: '#9CA3AF', flexShrink: 0 }}>{formatDate(cert.date_obtained)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
