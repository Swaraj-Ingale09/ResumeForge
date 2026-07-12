'use client'

import * as React from 'react'
import { useResumeStore } from '@/stores/resume-store'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { User, Mail, Phone, MapPin, Globe, Upload, X } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/ui/icons'

export function PersonalInfoStep() {
  const { currentResume, updatePersonalInfo } = useResumeStore()
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [profileImage, setProfileImage] = React.useState<string | null>(null)

  if (!currentResume) return null

  const info = currentResume.personal_info

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfileImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <div
              className="relative flex h-24 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-gray-50 transition-colors hover:border-black hover:bg-gray-100"
              onClick={() => fileInputRef.current?.click()}
            >
              {profileImage ? (
                <>
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setProfileImage(null)
                    }}
                    className="absolute right-1 top-1 rounded-full bg-black p-1 text-white opacity-80 hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-1 text-gray-400">
                  <Upload className="h-6 w-6" />
                  <span className="text-xs">Photo</span>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            <div className="flex-1 space-y-1">
              <h3 className="text-sm font-medium text-gray-700">Profile Photo</h3>
              <p className="text-xs text-gray-400">
                Upload a professional headshot. JPG, PNG or GIF. Max 2MB.
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 gap-2 text-xs"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3 w-3" /> Upload Photo
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">First Name</label>
              <Input
                value={info.first_name}
                onChange={(e) => updatePersonalInfo({ first_name: e.target.value })}
                placeholder="John"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Last Name</label>
              <Input
                value={info.last_name}
                onChange={(e) => updatePersonalInfo({ last_name: e.target.value })}
                placeholder="Doe"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Professional Title</label>
            <Input
              value={info.professional_title || ''}
              onChange={(e) =>
                updatePersonalInfo({ professional_title: e.target.value })
              }
              placeholder="e.g. Software Engineer"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              <span className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> Email
              </span>
            </label>
            <Input
              type="email"
              value={info.email}
              onChange={(e) => updatePersonalInfo({ email: e.target.value })}
              placeholder="john@example.com"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> Phone
                </span>
              </label>
              <Input
                type="tel"
                value={info.phone}
                onChange={(e) => updatePersonalInfo({ phone: e.target.value })}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> Location
                </span>
              </label>
              <Input
                value={info.location}
                onChange={(e) => updatePersonalInfo({ location: e.target.value })}
                placeholder="New York, NY"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Online Presence</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              <span className="flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" /> Website URL
              </span>
            </label>
            <Input
              type="url"
              value={info.website_url || ''}
              onChange={(e) => updatePersonalInfo({ website_url: e.target.value })}
              placeholder="https://yourwebsite.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              <span className="flex items-center gap-1.5">
                <LinkedinIcon className="h-3.5 w-3.5" /> LinkedIn URL
              </span>
            </label>
            <Input
              type="url"
              value={info.linkedin_url || ''}
              onChange={(e) => updatePersonalInfo({ linkedin_url: e.target.value })}
              placeholder="https://linkedin.com/in/johndoe"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              <span className="flex items-center gap-1.5">
                <GithubIcon className="h-3.5 w-3.5" /> GitHub URL
              </span>
            </label>
            <Input
              type="url"
              value={info.github_url || ''}
              onChange={(e) => updatePersonalInfo({ github_url: e.target.value })}
              placeholder="https://github.com/johndoe"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
