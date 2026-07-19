/**
 * Real file parsing for PDF and DOCX files.
 * Extracts text content from uploaded resume files.
 * Uses dynamic imports for heavy libraries (pdfjs-dist, mammoth).
 */

export interface ParsedFile {
  text: string
  pages?: number
  metadata?: Record<string, string>
  fileType: 'pdf' | 'docx' | 'txt' | 'unknown'
  fileName: string
  fileSize: number
}

export interface SectionDetection {
  name: string
  startIndex: number
  endIndex: number
  content: string
}

// Lazy-loaded library instances
let pdfjsLib: any = null
let mammothLib: any = null

async function getPdfjs() {
  if (!pdfjsLib) {
    pdfjsLib = await import('pdfjs-dist')
    if (typeof window !== 'undefined') {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`
    }
  }
  return pdfjsLib
}

async function getMammoth() {
  if (!mammothLib) {
    mammothLib = await import('mammoth')
  }
  return mammothLib
}

/**
 * Extract text from a PDF file using pdf.js
 */
async function extractPdfText(file: File): Promise<{ text: string; pages: number }> {
  const pdfjs = await getPdfjs()
  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise
  const totalPages = pdf.numPages
  const textParts: string[] = []

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const pageText = content.items
      .map((item: any) => item.str)
      .join(' ')
    textParts.push(pageText)
  }

  return {
    text: textParts.join('\n\n'),
    pages: totalPages,
  }
}

/**
 * Extract text from a DOCX file using mammoth
 */
async function extractDocxText(file: File): Promise<string> {
  const mammoth = await getMammoth()
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value
}

/**
 * Parse any supported file and extract text content
 */
export async function parseFile(file: File): Promise<ParsedFile> {
  const baseInfo = {
    fileName: file.name,
    fileSize: file.size,
    metadata: {} as Record<string, string>,
  }

  try {
    if (file.name.endsWith('.pdf')) {
      const { text, pages } = await extractPdfText(file)
      return { ...baseInfo, text, pages, fileType: 'pdf' }
    }

    if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
      const text = await extractDocxText(file)
      return { ...baseInfo, text, fileType: 'docx' }
    }

    // Plain text fallback
    const text = await file.text()
    return { ...baseInfo, text, fileType: 'txt' }
  } catch (error) {
    console.error('File parsing error:', error)
    // Fallback: try to read as text
    try {
      const text = await file.text()
      return { ...baseInfo, text, fileType: 'txt' }
    } catch {
      return { ...baseInfo, text: '', fileType: 'unknown' }
    }
  }
}

/**
 * Detect common resume sections from raw text
 */
export function detectSections(text: string): SectionDetection[] {
  const sectionPatterns = [
    /(?:^|\n)(?:CONTACT|CONTACTS|PERSONAL\s+INFO(?:RMATION)?|REACH)\s*\n/i,
    /(?:^|\n)(?:SUMMARY|PROFESSIONAL\s+SUMMARY|OBJECTIVE|CAREER\s+OBJECTIVE|PROFILE|ABOUT\s+ME|OVERVIEW)\s*\n/i,
    /(?:^|\n)(?:EXPERIENCE|WORK\s+EXPERIENCE|EMPLOYMENT|PROFESSIONAL\s+EXPERIENCE|WORK\s+HISTORY|CAREER\s+HISTORY)\s*\n/i,
    /(?:^|\n)(?:EDUCATION|ACADEMIC|QUALIFICATIONS|EDUCATIONAL\s+BACKGROUND)\s*\n/i,
    /(?:^|\n)(?:SKILLS|TECHNICAL\s+SKILLS|CORE\s+COMPETENCIES|EXPERTISE|COMPETENCIES|TECHNICAL\s+EXPERTISE|KEY\s+SKILLS)\s*\n/i,
    /(?:^|\n)(?:PROJECTS|PROJECT\s+EXPERIENCE|PORTFOLIO|PERSONAL\s+PROJECTS)\s*\n/i,
    /(?:^|\n)(?:CERTIFICATIONS?|LICENSES?|CREDENTIALS?|CERTIFICATES?)\s*\n/i,
    /(?:^|\n)(?:ACHIEVEMENTS?|ACCOMPLISHMENTS?|AWARDS?|HONORS?|RECOGNITION)\s*\n/i,
    /(?:^|\n)(?:VOLUNTEER|VOLUNTEERING|COMMUNITY\s+SERVICE|PHILANTHROPY)\s*\n/i,
    /(?:^|\n)(?:LANGUAGES?|FOREIGN\s+LANGUAGES?)\s*\n/i,
    /(?:^|\n)(?:REFERENCES?|PROFESSIONAL\s+REFERENCES?)\s*\n/i,
    /(?:^|\n)(?:INTERESTS?|HOBBIES|ACTIVITIES)\s*\n/i,
  ]

  const sectionNames = [
    'Contact Information',
    'Professional Summary',
    'Work Experience',
    'Education',
    'Skills',
    'Projects',
    'Certifications',
    'Achievements',
    'Volunteer Experience',
    'Languages',
    'References',
    'Interests',
  ]

  const sections: SectionDetection[] = []

  for (let i = 0; i < sectionPatterns.length; i++) {
    const matches = text.matchAll(new RegExp(sectionPatterns[i].source, 'gim'))
    for (const match of matches) {
      if (match.index !== undefined) {
        sections.push({
          name: sectionNames[i],
          startIndex: match.index,
          endIndex: match.index + match[0].length,
          content: '',
        })
      }
    }
  }

  // Sort by position and fill content
  sections.sort((a, b) => a.startIndex - b.startIndex)
  for (let i = 0; i < sections.length; i++) {
    const start = sections[i].endIndex
    const end = i + 1 < sections.length ? sections[i + 1].startIndex : text.length
    sections[i].content = text.slice(start, end).trim()
  }

  return sections
}

/**
 * Extract contact information from text
 */
export function extractContactInfo(text: string) {
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/)
  const linkedinMatch = text.match(/(?:linkedin\.com\/in\/|linkedin\.com\/profile\/)[a-zA-Z0-9_-]+/i)
  const githubMatch = text.match(/(?:github\.com\/)[a-zA-Z0-9_-]+/i)
  const locationMatch = text.match(/(?:[A-Z][a-z]+(?:\s[A-Z][a-z]+)*,?\s*[A-Z]{2}(?:\s+\d{5})?)/)

  return {
    email: emailMatch?.[0] || null,
    phone: phoneMatch?.[0] || null,
    linkedin: linkedinMatch?.[0] || null,
    github: githubMatch?.[0] || null,
    location: locationMatch?.[0] || null,
  }
}
