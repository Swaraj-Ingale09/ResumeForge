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

export function CreativeTemplate({ resume, theme, scale = 1, fluid = false }: TemplateProps) {
  const { personal_info, summary, experience, education, skills, projects, certifications } = resume

  const fullName = React.useMemo(
    () => [personal_info.first_name, personal_info.last_name].filter(Boolean).join(' '),
    [personal_info.first_name, personal_info.last_name]
  )

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <h2
      style={{
        fontSize: 13 * scale,
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: `${1 * scale}px`,
        color: theme.primaryColor,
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
      <div style={{ display: 'flex' }}>
        {/* Sidebar */}
        <div
          style={{
            width: '33.333%',
            flexShrink: 0,
            padding: 24 * scale,
            backgroundColor: theme.primaryColor,
            minHeight: `${297}mm`,
            color: '#ffffff',
          }}
        >
          {personal_info.profile_image && (
            <div style={{ width: 96, height: 96, borderRadius: '50%', overflow: 'hidden', margin: '0 auto 16px', border: '4px solid rgba(255,255,255,0.3)' }}>
              <img src={personal_info.profile_image} alt="Profile photo of the resume owner" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          {fullName && (
            <h1 style={{ fontSize: 22 * scale, fontWeight: 700 }}>{fullName}</h1>
          )}
          {personal_info.professional_title && (
            <p style={{ fontSize: 12 * scale, color: 'rgba(255,255,255,0.8)', marginTop: 4 * scale }}>
              {personal_info.professional_title}
            </p>
          )}

          {/* Contact */}
          <div style={{ marginTop: 24 * scale }}>
            <h3 style={{ fontSize: 10 * scale, fontWeight: 600, textTransform: 'uppercase', letterSpacing: `${1.5 * scale}px`, color: 'rgba(255,255,255,0.6)', marginBottom: 8 * scale }}>Contact</h3>
            {personal_info.email && (
              <p style={{ fontSize: 10 * scale, color: 'rgba(255,255,255,0.9)', marginBottom: 4 * scale, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail style={{ width: 12, height: 12, flexShrink: 0 }} /> {personal_info.email}
              </p>
            )}
            {personal_info.phone && (
              <p style={{ fontSize: 10 * scale, color: 'rgba(255,255,255,0.9)', marginBottom: 4 * scale, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone style={{ width: 12, height: 12, flexShrink: 0 }} /> {personal_info.phone}
              </p>
            )}
            {personal_info.location && (
              <p style={{ fontSize: 10 * scale, color: 'rgba(255,255,255,0.9)', marginBottom: 4 * scale, display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin style={{ width: 12, height: 12, flexShrink: 0 }} /> {personal_info.location}
              </p>
            )}
            {personal_info.linkedin_url && (
              <p style={{ fontSize: 10 * scale, color: 'rgba(255,255,255,0.9)', marginBottom: 4 * scale, display: 'flex', alignItems: 'center', gap: 8 }}>
                <LinkedinIcon style={{ width: 12, height: 12, flexShrink: 0 }} /> {personal_info.linkedin_url}
              </p>
            )}
            {personal_info.github_url && (
              <p style={{ fontSize: 10 * scale, color: 'rgba(255,255,255,0.9)', marginBottom: 4 * scale, display: 'flex', alignItems: 'center', gap: 8 }}>
                <GithubIcon style={{ width: 12, height: 12, flexShrink: 0 }} /> {personal_info.github_url}
              </p>
            )}
          </div>

          {/* Skills in sidebar */}
          {skills.length > 0 && (
            <div style={{ marginTop: 24 * scale }}>
              <h3 style={{ fontSize: 10 * scale, fontWeight: 600, textTransform: 'uppercase', letterSpacing: `${1.5 * scale}px`, color: 'rgba(255,255,255,0.6)', marginBottom: 8 * scale }}>Skills</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {skills.map((skill) => (
                  <span
                    key={skill.id}
                    style={{
                      fontSize: 9 * scale,
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      color: 'rgba(255,255,255,0.9)',
                      padding: `${2 * scale}px ${8 * scale}px`,
                      borderRadius: 9999,
                    }}
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Education in sidebar */}
          {education.length > 0 && (
            <div style={{ marginTop: 24 * scale }}>
              <h3 style={{ fontSize: 10 * scale, fontWeight: 600, textTransform: 'uppercase', letterSpacing: `${1.5 * scale}px`, color: 'rgba(255,255,255,0.6)', marginBottom: 8 * scale }}>Education</h3>
              {education.map((edu) => (
                <div key={edu.id} style={{ marginBottom: 8 * scale }}>
                  <p style={{ fontSize: 10 * scale, fontWeight: 600, color: '#ffffff' }}>{edu.degree}</p>
                  {edu.institution && (
                    <p style={{ fontSize: 9 * scale, color: 'rgba(255,255,255,0.8)' }}>{edu.institution}</p>
                  )}
                  <p style={{ fontSize: 9 * scale, color: 'rgba(255,255,255,0.6)' }}>
                    {formatDate(edu.start_date)} - {formatDate(edu.end_date || '')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main content */}
        <div style={{ flex: 1, padding: 24 * scale }}>
          {/* Summary */}
          {summary && (
            <section style={{ marginBottom: 20 * scale }}>
              <SectionTitle>About Me</SectionTitle>
              <p style={{ fontSize: 11 * scale, color: '#4B5563', whiteSpace: 'pre-line' }}>{summary}</p>
            </section>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <section style={{ marginBottom: 20 * scale }}>
              <SectionTitle>Experience</SectionTitle>
              <div>
                {experience.map((exp) => (
                  <div key={exp.id} style={{ marginBottom: 16 * scale }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontSize: 12 * scale, fontWeight: 600, color: '#000000' }}>{exp.position}</span>
                      <span style={{ fontSize: 10 * scale, color: '#9CA3AF', flexShrink: 0 }}>
                        {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date || '')}
                      </span>
                    </div>
                    {exp.company && (
                      <p style={{ fontSize: 11 * scale, color: '#6B7280' }}>{exp.company}</p>
                    )}
                    {exp.highlights.length > 0 && (
                      <ul style={{ marginTop: 4 * scale, paddingLeft: 12 * scale, listStyleType: 'none' }}>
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

          {/* Projects */}
          {projects.length > 0 && (
            <section style={{ marginBottom: 20 * scale }}>
              <SectionTitle>Projects</SectionTitle>
              <div>
                {projects.map((project) => (
                  <div key={project.id} style={{ marginBottom: 12 * scale }}>
                    <span style={{ fontSize: 12 * scale, fontWeight: 600, color: '#000000' }}>{project.name}</span>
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
            <section style={{ marginBottom: 20 * scale }}>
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
      </div>
    </div>
  )
}
