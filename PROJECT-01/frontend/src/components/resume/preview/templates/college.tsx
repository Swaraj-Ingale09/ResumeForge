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

export function CollegeTemplate({ resume, theme, scale = 1, fluid = false }: TemplateProps) {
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
    if (personal_info.linkedin_url) items.push({ icon: <LinkedinIcon style={{ width: 12, height: 12 }} />, text: personal_info.linkedin_url })
    if (personal_info.github_url) items.push({ icon: <GithubIcon style={{ width: 12, height: 12 }} />, text: personal_info.github_url })
    return items
  }, [personal_info])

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
        letterSpacing: `${1.5 * scale}px`,
        color: theme.primaryColor,
        marginBottom: 8 * scale,
        paddingBottom: 4 * scale,
        borderBottom: `1px solid ${theme.primaryColor}40`,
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
      <div style={{ textAlign: 'center', marginBottom: 20 * scale }}>
        {fullName && (
          <h1 style={{ fontSize: 22 * scale, fontWeight: 700, color: theme.primaryColor }}>{fullName}</h1>
        )}
        {personal_info.professional_title && (
          <p style={{ fontSize: 12 * scale, color: '#6B7280', marginTop: 4 * scale }}>{personal_info.professional_title}</p>
        )}
        {contactItems.length > 0 && (
          <div style={{ marginTop: 8 * scale, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12 * scale, fontSize: 10 * scale, color: '#6B7280' }}>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {item.icon}
                {item.text}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Education FIRST */}
      {education.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Education</SectionTitle>
          <div>
            {education.map((edu) => (
              <div key={edu.id} style={{ marginBottom: 10 * scale }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <span style={{ fontSize: 12 * scale, fontWeight: 600, color: '#000000' }}>
                      {edu.degree}{edu.field_of_study && ` in ${edu.field_of_study}`}
                    </span>
                    {edu.institution && (
                      <span style={{ fontSize: 11 * scale, color: '#4B5563' }}> - {edu.institution}</span>
                    )}
                  </div>
                  <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                    {formatDate(edu.start_date)} - {formatDate(edu.end_date || '')}
                  </span>
                </div>
                {edu.gpa && (
                  <p style={{ fontSize: 10 * scale, color: '#6B7280' }}>GPA: {edu.gpa}</p>
                )}
                {edu.highlights.length > 0 && (
                  <ul style={{ marginTop: 4 * scale, paddingLeft: 16 * scale, listStyleType: 'disc' }}>
                    {edu.highlights.filter(Boolean).map((h, i) => (
                      <li key={i} style={{ fontSize: 10 * scale, color: '#4B5563', marginBottom: 2 * scale }}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects - prominent for college students */}
      {projects.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Projects</SectionTitle>
          <div>
            {projects.map((project) => (
              <div key={project.id} style={{ marginBottom: 12 * scale, padding: `${8 * scale}px`, backgroundColor: '#F9FAFB', borderRadius: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 12 * scale, fontWeight: 600, color: '#000000' }}>{project.name}</span>
                  <div style={{ display: 'flex', gap: 8, fontSize: 9 * scale, color: '#9CA3AF' }}>
                    {project.url && <span>{project.url}</span>}
                    {project.github_url && <span>{project.github_url}</span>}
                  </div>
                </div>
                {project.description && (
                  <p style={{ marginTop: 4 * scale, fontSize: 10 * scale, color: '#4B5563' }}>{project.description}</p>
                )}
                {project.technologies.length > 0 && (
                  <div style={{ marginTop: 6 * scale, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {project.technologies.map((tech, i) => (
                      <span key={i} style={{ fontSize: 8 * scale, backgroundColor: `${theme.primaryColor}15`, color: theme.primaryColor, padding: `${2 * scale}px ${6 * scale}px`, borderRadius: 2 }}>
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
                {project.highlights.length > 0 && (
                  <ul style={{ marginTop: 4 * scale, paddingLeft: 16 * scale, listStyleType: 'disc' }}>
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

      {/* Skills */}
      {skills.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Skills</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '4px 16px' }}>
            {Object.entries(groupedSkills).map(([category, catSkills]) => (
              <div key={category}>
                <span style={{ fontSize: 10 * scale, fontWeight: 600, color: theme.primaryColor }}>{category}:</span>{' '}
                <span style={{ fontSize: 10 * scale, color: '#4B5563' }}>{catSkills.map((s) => s.name).join(', ')}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Experience - brief */}
      {experience.length > 0 && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Experience</SectionTitle>
          <div>
            {experience.map((exp) => (
              <div key={exp.id} style={{ marginBottom: 8 * scale }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <span style={{ fontSize: 11 * scale, fontWeight: 600, color: '#000000' }}>{exp.position}</span>
                    {exp.company && (
                      <span style={{ fontSize: 10 * scale, color: '#4B5563' }}> - {exp.company}</span>
                    )}
                  </div>
                  <span style={{ fontSize: 9 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                    {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date || '')}
                  </span>
                </div>
                {exp.highlights.length > 0 && (
                  <ul style={{ marginTop: 4 * scale, paddingLeft: 16 * scale, listStyleType: 'disc' }}>
                    {exp.highlights.filter(Boolean).slice(0, 3).map((h, i) => (
                      <li key={i} style={{ fontSize: 10 * scale, color: '#4B5563', marginBottom: 2 * scale }}>{h}</li>
                    ))}
                  </ul>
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
              <div key={cert.id} style={{ fontSize: 10 * scale, marginBottom: 4 * scale }}>
                <span style={{ fontWeight: 600, color: '#000000' }}>{cert.name}</span>
                <span style={{ color: '#6B7280' }}> - {cert.issuer}</span>
                <span style={{ color: '#9CA3AF' }}> ({formatDate(cert.date_obtained)})</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Summary */}
      {summary && (
        <section style={{ marginBottom: 16 * scale }}>
          <SectionTitle>Objective</SectionTitle>
          <p style={{ fontSize: 11 * scale, color: '#374151', whiteSpace: 'pre-line' }}>{summary}</p>
        </section>
      )}
    </div>
  )
}
