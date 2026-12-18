import type { Resume } from '@/types'

const STORAGE_KEY = 'resumeforge-resumes'

export function saveResumeLocally(resume: Resume): void {
  const resumes = getAllResumes()
  const index = resumes.findIndex(r => r.id === resume.id)
  if (index >= 0) {
    resumes[index] = { ...resume, updated_at: new Date().toISOString() }
  } else {
    resumes.push(resume)
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes))
}

export function getAllResumes(): Resume[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function getResumeLocally(id: string): Resume | null {
  const resumes = getAllResumes()
  return resumes.find(r => r.id === id) || null
}

export function deleteResumeLocally(id: string): void {
  const resumes = getAllResumes().filter(r => r.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes))
}

export function downloadResumeJSON(resume: Resume): void {
  const data = JSON.stringify(resume, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${resume.title || 'resume'}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function importResumeFromFile(file: File): Promise<Resume> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const resume = JSON.parse(e.target?.result as string) as Resume
        resume.id = crypto.randomUUID()
        resume.updated_at = new Date().toISOString()
        resolve(resume)
      } catch {
        reject(new Error('Invalid resume file'))
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

export function downloadAllResumesBackup(): void {
  const resumes = getAllResumes()
  const data = JSON.stringify(resumes, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `resumeforge-backup-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function importAllResumesBackup(file: File): Promise<Resume[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const resumes = JSON.parse(e.target?.result as string) as Resume[]
        const existing = getAllResumes()
        const existingIds = new Set(existing.map(r => r.id))
        const newResumes = resumes.filter(r => !existingIds.has(r.id))
        const merged = [...existing, ...newResumes]
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
        resolve(merged)
      } catch {
        reject(new Error('Invalid backup file'))
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

export function getStorageInfo(): { used: number; available: number } {
  const data = localStorage.getItem(STORAGE_KEY) || ''
  const usedBytes = new Blob([data]).size
  return {
    used: usedBytes,
    available: 5 * 1024 * 1024 - usedBytes,
  }
}
