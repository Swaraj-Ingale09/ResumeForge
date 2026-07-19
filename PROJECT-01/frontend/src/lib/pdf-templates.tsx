import React, { useMemo } from 'react'
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'
import type { Resume, ResumeTheme } from '@/types'

// Register fonts with caching
// Use local fallback fonts for faster loading
Font.register({
  family: 'Inter',
  fonts: [
    {
      src: 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hjQ.woff2',
      // Preload hint - browser will cache this
      fontStyle: 'normal',
      fontWeight: '400',
    },
    {
      src: 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hjQ.woff2',
      fontStyle: 'normal',
      fontWeight: '700',
    },
  ],
})

// Memoized styles creation
function createStyles(theme: ResumeTheme) {
  const primary = theme.primaryColor || '#000000'

  return StyleSheet.create({
    page: {
      padding: 40,
      fontSize: 10,
      fontFamily: 'Inter',
      lineHeight: 1.5,
      color: '#1a1a1a',
    },
    header: {
      marginBottom: 20,
      textAlign: 'center',
      borderBottomWidth: 2,
      borderBottomColor: primary,
      paddingBottom: 15,
    },
    name: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 4,
      color: primary,
    },
    title: {
      fontSize: 12,
      color: '#666',
      marginBottom: 8,
    },
    contactRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      flexWrap: 'wrap',
      fontSize: 9,
      color: '#555',
      gap: 8,
    },
    contactItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    contactSeparator: {
      marginHorizontal: 4,
      color: '#ccc',
    },
    section: {
      marginBottom: 15,
    },
    sectionTitle: {
      fontSize: 11,
      fontWeight: 'bold',
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 8,
      borderBottomWidth: 1,
      borderBottomColor: primary,
      paddingBottom: 4,
      color: primary,
    },
    summaryText: {
      fontSize: 10,
      color: '#333',
      lineHeight: 1.6,
    },
    experienceItem: {
      marginBottom: 10,
    },
    expHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 2,
    },
    expLeft: {
      flexDirection: 'column',
      flex: 1,
    },
    expPosition: {
      fontWeight: 'bold',
      fontSize: 11,
    },
    expCompany: {
      color: '#444',
      fontSize: 10,
    },
    expDate: {
      color: '#888',
      fontSize: 9,
      textAlign: 'right',
    },
    expLocation: {
      color: '#666',
      fontSize: 9,
    },
    bulletRow: {
      flexDirection: 'row',
      marginBottom: 2,
      paddingLeft: 12,
    },
    bullet: {
      width: 8,
      fontSize: 10,
      color: '#555',
    },
    bulletText: {
      flex: 1,
      fontSize: 10,
      color: '#333',
    },
    educationItem: {
      marginBottom: 8,
    },
    eduHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 2,
    },
    eduLeft: {
      flexDirection: 'column',
      flex: 1,
    },
    eduDegree: {
      fontWeight: 'bold',
      fontSize: 11,
    },
    eduInstitution: {
      color: '#444',
      fontSize: 10,
    },
    eduDate: {
      color: '#888',
      fontSize: 9,
      textAlign: 'right',
    },
    eduGpa: {
      color: '#666',
      fontSize: 9,
    },
    skillsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    skillCategoryBlock: {
      marginBottom: 6,
    },
    skillCategoryLabel: {
      fontWeight: 'bold',
      fontSize: 10,
      color: primary,
    },
    skillList: {
      color: '#444',
      fontSize: 10,
      marginTop: 2,
    },
    projectItem: {
      marginBottom: 10,
    },
    projHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 2,
    },
    projName: {
      fontWeight: 'bold',
      fontSize: 11,
    },
    projDate: {
      color: '#888',
      fontSize: 9,
    },
    projDescription: {
      fontSize: 10,
      color: '#333',
      marginBottom: 2,
    },
    projTech: {
      fontSize: 9,
      color: '#666',
      marginBottom: 2,
    },
    certItem: {
      marginBottom: 6,
    },
    certHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 1,
    },
    certName: {
      fontWeight: 'bold',
      fontSize: 10,
    },
    certDate: {
      color: '#888',
      fontSize: 9,
    },
    certIssuer: {
      color: '#666',
      fontSize: 9,
    },
    certCredential: {
      color: '#888',
      fontSize: 8,
    },
    emptyState: {
      alignItems: 'center',
      padding: 20,
    },
    emptyText: {
      color: '#999',
      fontSize: 10,
      fontStyle: 'italic',
    },
  })
}

// Memoized skill grouping
function groupSkillsByCategory(skills: Resume['skills']) {
  const grouped: Record<string, string[]> = {}
  for (const skill of skills) {
    const cat = skill.category || 'General'
    if (!grouped[cat]) grouped[cat] = []
    grouped[cat].push(skill.name)
  }
  return grouped
}

interface PDFDocProps {
  resume: Resume
  theme: ResumeTheme
}

export function ResumePDFDocument({ resume, theme }: PDFDocProps) {
  // Memoize styles to prevent recreation on every render
  const styles = useMemo(() => createStyles(theme), [theme])

  // Memoize resume sections
  const { personal_info, summary, experience, education, skills, projects, certifications } = resume

  // Memoize computed values
  const fullName = useMemo(
    () => [personal_info.first_name, personal_info.last_name].filter(Boolean).join(' '),
    [personal_info.first_name, personal_info.last_name]
  )

  const contactParts = useMemo(
    () => [
      personal_info.email,
      personal_info.phone,
      personal_info.location,
    ].filter(Boolean),
    [personal_info.email, personal_info.phone, personal_info.location]
  )

  const linkParts = useMemo(
    () => [
      personal_info.linkedin_url,
      personal_info.github_url,
      personal_info.portfolio_url,
      personal_info.website_url,
    ].filter(Boolean),
    [personal_info.linkedin_url, personal_info.github_url, personal_info.portfolio_url, personal_info.website_url]
  )

  const groupedSkills = useMemo(() => groupSkillsByCategory(skills), [skills])

  // Memoize filtered highlights
  const experienceHighlights = useMemo(
    () => experience.map((exp) => exp.highlights.filter(Boolean)),
    [experience]
  )

  const educationHighlights = useMemo(
    () => education.map((edu) => edu.highlights.filter(Boolean)),
    [education]
  )

  const projectHighlights = useMemo(
    () => projects.map((proj) => proj.highlights.filter(Boolean)),
    [projects]
  )

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {fullName && <Text style={styles.name}>{fullName}</Text>}
          {personal_info.professional_title && (
            <Text style={styles.title}>{personal_info.professional_title}</Text>
          )}
          {contactParts.length > 0 && (
            <View style={styles.contactRow}>
              {contactParts.map((part, i) => (
                <React.Fragment key={i}>
                  <Text style={styles.contactItem}>{part}</Text>
                  {i < contactParts.length - 1 && (
                    <Text style={styles.contactSeparator}>|</Text>
                  )}
                </React.Fragment>
              ))}
            </View>
          )}
          {linkParts.length > 0 && (
            <View style={[styles.contactRow, { marginTop: 4 }]}>
              {linkParts.map((link, i) => (
                <React.Fragment key={i}>
                  <Text style={styles.contactItem}>{link}</Text>
                  {i < linkParts.length - 1 && (
                    <Text style={styles.contactSeparator}>|</Text>
                  )}
                </React.Fragment>
              ))}
            </View>
          )}
        </View>

        {summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summaryText}>{summary}</Text>
          </View>
        )}

        {experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experience</Text>
            {experience.map((exp, idx) => (
              <View key={exp.id} style={styles.experienceItem}>
                <View style={styles.expHeader}>
                  <View style={styles.expLeft}>
                    <Text style={styles.expPosition}>{exp.position}</Text>
                    {exp.company && <Text style={styles.expCompany}>{exp.company}</Text>}
                    {exp.location && <Text style={styles.expLocation}>{exp.location}</Text>}
                  </View>
                  <View>
                    <Text style={styles.expDate}>
                      {exp.start_date}
                      {exp.end_date ? ` - ${exp.end_date}` : exp.is_current ? ' - Present' : ''}
                    </Text>
                  </View>
                </View>
                {experienceHighlights[idx].map((h, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Text style={styles.bullet}>{'\u2022'}</Text>
                    <Text style={styles.bulletText}>{h}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {education.map((edu, idx) => (
              <View key={edu.id} style={styles.educationItem}>
                <View style={styles.eduHeader}>
                  <View style={styles.eduLeft}>
                    <Text style={styles.eduDegree}>
                      {edu.degree}
                      {edu.field_of_study ? ` in ${edu.field_of_study}` : ''}
                    </Text>
                    <Text style={styles.eduInstitution}>{edu.institution}</Text>
                    {edu.gpa && <Text style={styles.eduGpa}>GPA: {edu.gpa}</Text>}
                  </View>
                  <View>
                    <Text style={styles.eduDate}>
                      {edu.start_date}
                      {edu.end_date ? ` - ${edu.end_date}` : ''}
                    </Text>
                  </View>
                </View>
                {educationHighlights[idx].map((h, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Text style={styles.bullet}>{'\u2022'}</Text>
                    <Text style={styles.bulletText}>{h}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            {Object.entries(groupedSkills).map(([category, skillNames]) => (
              <View key={category} style={styles.skillCategoryBlock}>
                <Text style={styles.skillCategoryLabel}>{category}</Text>
                <Text style={styles.skillList}>{skillNames.join(' \u2022 ')}</Text>
              </View>
            ))}
          </View>
        )}

        {projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map((proj, idx) => (
              <View key={proj.id} style={styles.projectItem}>
                <View style={styles.projHeader}>
                  <Text style={styles.projName}>{proj.name}</Text>
                  {(proj.start_date || proj.end_date) && (
                    <Text style={styles.projDate}>
                      {proj.start_date}
                      {proj.end_date ? ` - ${proj.end_date}` : ''}
                    </Text>
                  )}
                </View>
                {proj.description && (
                  <Text style={styles.projDescription}>{proj.description}</Text>
                )}
                {proj.technologies.length > 0 && (
                  <Text style={styles.projTech}>{proj.technologies.join(' \u2022 ')}</Text>
                )}
                {projectHighlights[idx].map((h, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Text style={styles.bullet}>{'\u2022'}</Text>
                    <Text style={styles.bulletText}>{h}</Text>
                  </View>
                ))}
                {proj.url && (
                  <Text style={styles.projTech}>{proj.url}</Text>
                )}
                {proj.github_url && (
                  <Text style={styles.projTech}>{proj.github_url}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {certifications.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Certifications</Text>
            {certifications.map((cert) => (
              <View key={cert.id} style={styles.certItem}>
                <View style={styles.certHeader}>
                  <Text style={styles.certName}>{cert.name}</Text>
                  <Text style={styles.certDate}>{cert.date_obtained}</Text>
                </View>
                <Text style={styles.certIssuer}>{cert.issuer}</Text>
                {cert.credential_id && (
                  <Text style={styles.certCredential}>ID: {cert.credential_id}</Text>
                )}
                {cert.credential_url && (
                  <Text style={styles.certCredential}>{cert.credential_url}</Text>
                )}
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  )
}
