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

export function HybridTemplate({ resume, theme, scale = 1, fluid = false }: TemplateProps) {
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
        letterSpacing: `${1 * scale}px`,
        color: theme.primaryColor,
        borderBottom: `2px solid ${theme.primaryColor}`,
        paddingBottom: theme.spacing * scale,
        marginBottom: 8 * scale,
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
      {/* Header */}
      <div style={{ marginBottom: 20 * scale }}>
        {fullName && (
          <h1 style={{ fontSize: 24 * scale, fontWeight: 700, color: theme.primaryColor }}>{fullName}</h1>
        )}
        {personal_info.professional_title && (
          <p style={{ fontSize: 13 * scale, color: '#6B7280', marginTop: 4 * scale }}>{personal_info.professional_title}</p>
        )}
        {contactItems.length > 0 && (
          <div style={{ marginTop: 8 * scale, display: 'flex', flexWrap: 'wrap', gap: 16 * scale, fontSize: 10 * scale, color: '#6B7280' }}>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {item.icon}
                {item.text}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Summary */}
      {summary && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Professional Summary</SectionTitle>
          <p style={{ fontSize: 11 * scale, color: '#374151', whiteSpace: 'pre-line' }}>{summary}</p>
        </section>
      )}

      {/* Skills Summary - brief overview */}
      {skills.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Skills Overview</SectionTitle>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {skills.slice(0, 12).map((skill) => (
              <span
                key={skill.id}
                style={{
                  fontSize: 9 * scale,
                  backgroundColor: `${theme.primaryColor}15`,
                  color: theme.primaryColor,
                  padding: `${3 * scale}px ${8 * scale}px`,
                  borderRadius: 3,
                  fontWeight: 500,
                }}
              >
                {skill.name}
              </span>
            ))}
            {skills.length > 12 && (
              <span style={{ fontSize: 9 * scale, color: '#9CA3AF', padding: `${3 * scale}px` }}>
                +{skills.length - 12} more
              </span>
            )}
          </div>
        </section>
      )}

      {/* Experience - chronological */}
      {experience.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Experience</SectionTitle>
          <div>
            {experience.map((exp) => (
              <div key={exp.id} style={{ marginBottom: 14 * scale, paddingLeft: 12 * scale, borderLeft: `2px solid ${theme.primaryColor}30` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <span style={{ fontSize: 12 * scale, fontWeight: 600, color: '#000000' }}>{exp.position}</span>
                    {exp.company && (
                      <span style={{ fontSize: 11 * scale, color: '#4B5563' }}> at {exp.company}</span>
                    )}
                  </div>
                  <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                    {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date || '')}
                  </span>
                </div>
                {exp.description && (
                  <p style={{ marginTop: 4 * scale, fontSize: 10 * scale, color: '#4B5563' }}>{exp.description}</p>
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

      {/* Projects */}
      {projects.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Projects</SectionTitle>
          <div>
            {projects.map((project) => (
              <div key={project.id} style={{ marginBottom: 8 * scale }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 11 * scale, fontWeight: 600, color: '#000000' }}>{project.name}</span>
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
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Certifications</SectionTitle>
          <div>
            {certifications.map((cert) => (
              <div key={cert.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 * scale }}>
                <span style={{ fontSize: 11 * scale, color: '#000000' }}>
                  {cert.name} <span style={{ color: '#6B7280' }}>- {cert.issuer}</span>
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
