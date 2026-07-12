'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Award,
  Plus,
  Trash2,
  GripVertical,
  Building2,
  Calendar,
  ExternalLink,
} from 'lucide-react'

export function CertificationsStep() {
  const { currentResume, addCertification, updateCertification, removeCertification } =
    useResumeStore()
  const [draggedId, setDraggedId] = React.useState<string | null>(null)

  if (!currentResume) return null

  const handleAddCertification = () => {
    addCertification({
      name: '',
      issuer: '',
      date_obtained: '',
      credential_url: '',
    })
  }

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault()
    if (!draggedId || draggedId === targetId) return

    const certifications = [...currentResume.certifications]
    const dragIndex = certifications.findIndex((c) => c.id === draggedId)
    const targetIndex = certifications.findIndex((c) => c.id === targetId)

    const [removed] = certifications.splice(dragIndex, 1)
    certifications.splice(targetIndex, 0, removed)

    useResumeStore.setState((state) => ({
      currentResume: state.currentResume
        ? { ...state.currentResume, certifications }
        : null,
    }))

    setDraggedId(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Award className="h-5 w-5" />
          Certifications
        </h3>
        <Button onClick={handleAddCertification} size="sm" className="gap-2">
          <Plus className="h-4 w-4" /> Add Certification
        </Button>
      </div>

      {currentResume.certifications.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Award className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500 mb-4">No certifications added yet</p>
            <Button onClick={handleAddCertification} className="gap-2">
              <Plus className="h-4 w-4" /> Add Certification
            </Button>
          </CardContent>
        </Card>
      )}

      {currentResume.certifications.map((cert) => (
        <Card
          key={cert.id}
          draggable
          onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, cert.id)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e as unknown as React.DragEvent, cert.id)}
          className="group transition-shadow hover:shadow-md"
        >
          <CardHeader className="flex flex-row items-start gap-3 pb-3">
            <div className="mt-1 cursor-grab text-gray-300 hover:text-gray-500 active:cursor-grabbing">
              <GripVertical className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <span className="text-sm font-medium text-black">
                {cert.name || 'New Certification'}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeCertification(cert.id)}
              className="text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Certification Name
                </label>
                <Input
                  value={cert.name}
                  onChange={(e) => updateCertification(cert.id, { name: e.target.value })}
                  placeholder="AWS Solutions Architect"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Building2 className="h-3 w-3" /> Issuer
                  </span>
                </label>
                <Input
                  value={cert.issuer}
                  onChange={(e) => updateCertification(cert.id, { issuer: e.target.value })}
                  placeholder="Amazon Web Services"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> Date Obtained
                  </span>
                </label>
                <Input
                  type="month"
                  value={cert.date_obtained}
                  onChange={(e) =>
                    updateCertification(cert.id, { date_obtained: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credential ID
                </label>
                <Input
                  value={cert.credential_id || ''}
                  onChange={(e) =>
                    updateCertification(cert.id, { credential_id: e.target.value })
                  }
                  placeholder="ABC123XYZ"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" /> Credential URL
                </span>
              </label>
              <Input
                type="url"
                value={cert.credential_url || ''}
                onChange={(e) =>
                  updateCertification(cert.id, { credential_url: e.target.value })
                }
                placeholder="https://verify.example.com/cert/abc123"
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
