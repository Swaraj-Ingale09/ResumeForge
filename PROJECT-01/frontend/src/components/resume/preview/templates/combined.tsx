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

export function CombinedTemplate({ resume, theme, scale = 1, fluid = false }: TemplateProps) {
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
      <div style={{ backgroundColor: theme.primaryColor, color: '#ffffff', padding: `${16 * scale}px ${20 * scale}px` }}>
        {fullName && (
          <h1 style={{ fontSize: 22 * scale, fontWeight: 700 }}>{fullName}</h1>
        )}
        {personal_info.professional_title && (
          <p style={{ fontSize: 12 * scale, color: 'rgba(255,255,255,0.8)', marginTop: 2 * scale }}>{personal_info.professional_title}</p>
        )}
        <div style={{ marginTop: 8 * scale, display: 'flex', flexWrap: 'wrap', gap: 12 * scale, fontSize: 9 * scale, color: 'rgba(255,255,255,0.9)' }}>
          {personal_info.email && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Mail style={{ width: 10, height: 10 }} /> {personal_info.email}</span>
          )}
          {personal_info.phone && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Phone style={{ width: 10, height: 10 }} /> {personal_info.phone}</span>
          )}
          {personal_info.location && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin style={{ width: 10, height: 10 }} /> {personal_info.location}</span>
          )}
          {personal_info.linkedin_url && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><LinkedinIcon style={{ width: 10, height: 10 }} /> {personal_info.linkedin_url}</span>
          )}
          {personal_info.github_url && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><GithubIcon style={{ width: 10, height: 10 }} /> {personal_info.github_url}</span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', padding: `${16 * scale}px ${20 * scale}px` }}>
        {/* Left column - Skills */}
        <div style={{ width: '35%', flexShrink: 0, paddingRight: 16 * scale, borderRight: `1px solid #E5E7EB` }}>
          {/* Summary */}
          {summary && (
            <div style={{ marginBottom: 16 * scale }}>
              <SectionTitle>Summary</SectionTitle>
              <p style={{ fontSize: 10 * scale, color: '#374151', whiteSpace: 'pre-line' }}>{summary}</p>
            </div>
          )}

          {/* Skills */}
          {skills.length > 0 && (
            <div style={{ marginBottom: 16 * scale }}>
              <SectionTitle>Skills</SectionTitle>
              {Object.entries(groupedSkills).map(([category, catSkills]) => (
                <div key={category} style={{ marginBottom: 8 * scale }}>
                  <h4 style={{ fontSize: 9 * scale, fontWeight: 600, color: theme.primaryColor, marginBottom: 4 * scale, textTransform: 'uppercase', letterSpacing: `${0.5 * scale}px` }}>{category}</h4>
                  <div>
                    {catSkills.map((skill) => (
                      <div key={skill.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 * scale }}>
                        <span style={{ fontSize: 9 * scale, color: '#374151' }}>{skill.name}</span>
                        <div style={{ display: 'flex', gap: 2 }}>
                          {[1, 2, 3, 4, 5].map((level) => (
                            <div
                              key={level}
                              style={{
                                width: 6 * scale,
                                height: 6 * scale,
                                borderRadius: 1,
                                backgroundColor:
                                  (skill.proficiency === 'expert' && level <= 5) ||
                                  (skill.proficiency === 'advanced' && level <= 4) ||
                                  (skill.proficiency === 'intermediate' && level <= 3) ||
                                  (skill.proficiency === 'beginner' && level <= 2)
                                    ? theme.primaryColor
                                    : '#E5E7EB',
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div style={{ marginBottom: 16 * scale }}>
              <SectionTitle>Education</SectionTitle>
              {education.map((edu) => (
                <div key={edu.id} style={{ marginBottom: 8 * scale }}>
                  <span style={{ fontSize: 10 * scale, fontWeight: 600, color: '#000000' }}>
                    {edu.degree}{edu.field_of_study && ` in ${edu.field_of_study}`}
                  </span>
                  {edu.institution && (
                    <p style={{ fontSize: 9 * scale, color: '#6B7280' }}>{edu.institution}</p>
                  )}
                  <p style={{ fontSize: 9 * scale, color: '#9CA3AF' }}>
                    {formatDate(edu.start_date)} - {formatDate(edu.end_date || '')}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <div style={{ marginBottom: 16 * scale }}>
              <SectionTitle>Certifications</SectionTitle>
              {certifications.map((cert) => (
                <div key={cert.id} style={{ marginBottom: 6 * scale }}>
                  <span style={{ fontSize: 9 * scale, fontWeight: 600, color: '#000000' }}>{cert.name}</span>
                  <p style={{ fontSize: 8 * scale, color: '#6B7280' }}>{cert.issuer} - {formatDate(cert.date_obtained)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column - Experience & Projects */}
        <div style={{ flex: 1, paddingLeft: 16 * scale }}>
          {/* Experience */}
          {experience.length > 0 && (
            <div style={{ marginBottom: 16 * scale }}>
              <SectionTitle>Experience</SectionTitle>
              {experience.map((exp) => (
                <div key={exp.id} style={{ marginBottom: 12 * scale, paddingBottom: 8 * scale, borderBottom: '1px solid #F3F4F6' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontSize: 11 * scale, fontWeight: 600, color: '#000000' }}>{exp.position}</span>
                    <span style={{ fontSize: 9 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                      {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date || '')}
                    </span>
                  </div>
                  {exp.company && (
                    <p style={{ fontSize: 10 * scale, color: '#4B5563' }}>{exp.company}</p>
                  )}
                  {exp.description && (
                    <p style={{ marginTop: 4 * scale, fontSize: 9 * scale, color: '#4B5563' }}>{exp.description}</p>
                  )}
                  {exp.highlights.length > 0 && (
                    <ul style={{ marginTop: 4 * scale, paddingLeft: 14 * scale, listStyleType: 'disc' }}>
                      {exp.highlights.filter(Boolean).map((h, i) => (
                        <li key={i} style={{ fontSize: 9 * scale, color: '#4B5563', marginBottom: 2 * scale }}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <div style={{ marginBottom: 16 * scale }}>
              <SectionTitle>Projects</SectionTitle>
              {projects.map((project) => (
                <div key={project.id} style={{ marginBottom: 10 * scale }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontSize: 11 * scale, fontWeight: 600, color: '#000000' }}>{project.name}</span>
                    <div style={{ display: 'flex', gap: 6, fontSize: 8 * scale, color: '#9CA3AF' }}>
                      {project.url && <span>{project.url}</span>}
                      {project.github_url && <span>{project.github_url}</span>}
                    </div>
                  </div>
                  {project.description && (
                    <p style={{ marginTop: 2 * scale, fontSize: 9 * scale, color: '#4B5563' }}>{project.description}</p>
                  )}
                  {project.technologies.length > 0 && (
                    <div style={{ marginTop: 4 * scale, display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                      {project.technologies.map((tech, i) => (
                        <span key={i} style={{ fontSize: 7 * scale, backgroundColor: `${theme.primaryColor}15`, color: theme.primaryColor, padding: `${1 * scale}px ${4 * scale}px`, borderRadius: 2 }}>
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
