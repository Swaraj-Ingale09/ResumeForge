'use client'

import * as React from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { api } from '@/lib/api'
import { useTheme } from '@/components/layout/theme-provider'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Avatar } from '@/components/ui/avatar'
import { useUIStore } from '@/stores/ui-store'
import { Loader2, Upload, Trash2, AlertTriangle, X } from 'lucide-react'

function Toggle({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (v: boolean) => void }) {
  return (
    <label className="relative inline-flex cursor-pointer items-center">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onCheckedChange(e.target.checked)}
      />
      <div className="h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-foreground peer-checked:after:translate-x-full" />
    </label>
  )
}

function DeleteConfirmationModal({ open, onConfirm, onCancel }: { open: boolean; onConfirm: () => void; onCancel: () => void }) {
  const [confirmText, setConfirmText] = React.useState('')
  const isConfirmed = confirmText === 'DELETE'

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-md rounded-2xl border border-border/40 bg-card p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10">
            <AlertTriangle className="h-5 w-5 text-red-500" />
          </div>
          <div>
            <h3 className="font-semibold font-[family-name:var(--font-display)]">Delete Account</h3>
            <p className="text-xs text-muted-foreground">This action cannot be undone</p>
          </div>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          This will permanently delete your account, all resumes, cover letters, job applications, and portfolio data. This action is irreversible.
        </p>
        <div className="mb-4 space-y-2">
          <label className="text-sm font-medium">Type <span className="font-mono font-bold">DELETE</span> to confirm</label>
          <Input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="Type DELETE"
          />
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
          <Button variant="destructive" size="sm" disabled={!isConfirmed} onClick={onConfirm} className="gap-2">
            <Trash2 className="h-3.5 w-3.5" />
            Delete Everything
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const { user, setUser } = useAuthStore()
  const { addToast } = useUIStore()
  const { theme, setTheme } = useTheme()
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [fullName, setFullName] = React.useState(user?.full_name || '')
  const [email, setEmail] = React.useState(user?.email || '')
  const [professionalTitle, setProfessionalTitle] = React.useState('')
  const [phone, setPhone] = React.useState('')
  const [location, setLocation] = React.useState('')
  const [isSaving, setIsSaving] = React.useState(false)
  const [isLoadingProfile, setIsLoadingProfile] = React.useState(true)

  const [currentPassword, setCurrentPassword] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [isChangingPassword, setIsChangingPassword] = React.useState(false)

  const [emailNotifications, setEmailNotifications] = React.useState(true)
  const [showDeleteModal, setShowDeleteModal] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)

  React.useEffect(() => {
    async function fetchProfile() {
      try {
        const data = await api.get<{
          id: string; email: string; full_name: string
          professional_title?: string; phone?: string; location?: string
          avatar_url?: string; created_at: string; updated_at: string
        }>('/users/me/')

        setFullName(data.full_name || '')
        setEmail(data.email || '')
        setProfessionalTitle(data.professional_title || '')
        setPhone(data.phone || '')
        setLocation(data.location || '')

        if (setUser) {
          setUser({ ...user!, full_name: data.full_name, email: data.email, avatar_url: data.avatar_url })
        }
      } catch (err) {
        console.error('Failed to load profile:', err)
      } finally {
        setIsLoadingProfile(false)
      }
    }
    fetchProfile()
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const updated = await api.put<{
        id: string; email: string; full_name: string
        professional_title?: string; phone?: string; location?: string
        avatar_url?: string; created_at: string; updated_at: string
      }>('/users/me/', {
        full_name: fullName, email, professional_title: professionalTitle, phone, location,
      })

      if (setUser) {
        setUser({ ...user!, full_name: updated.full_name, email: updated.email, avatar_url: updated.avatar_url })
      }
      addToast({ title: 'Settings saved successfully', variant: 'success' })
    } catch (err) {
      addToast({ title: 'Failed to save settings', description: err instanceof Error ? err.message : 'An error occurred', variant: 'error' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      addToast({ title: 'Image must be under 2MB', variant: 'error' })
      return
    }

    const formData = new FormData()
    formData.append('avatar', file)

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'}/users/me/avatar/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('rf_access_token')}` },
        body: formData,
      })

      if (res.ok) {
        const data = await res.json()
        const avatarUrl = data.avatar_url || data.data?.avatar_url
        if (setUser && avatarUrl) {
          setUser({ ...user!, avatar_url: avatarUrl })
        }
        addToast({ title: 'Avatar updated', variant: 'success' })
      } else {
        addToast({ title: 'Failed to upload avatar', variant: 'error' })
      }
    } catch {
      addToast({ title: 'Failed to upload avatar', variant: 'error' })
    }
  }

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      addToast({ title: 'Passwords do not match', variant: 'error' })
      return
    }
    if (newPassword.length < 8) {
      addToast({ title: 'Password must be at least 8 characters', variant: 'error' })
      return
    }

    setIsChangingPassword(true)
    try {
      await api.post('/users/change-password/', { current_password: currentPassword, new_password: newPassword })
      addToast({ title: 'Password changed successfully', variant: 'success' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      addToast({ title: 'Failed to change password', description: err instanceof Error ? err.message : 'An error occurred', variant: 'error' })
    } finally {
      setIsChangingPassword(false)
    }
  }

  const handleDeleteAccount = async () => {
    setIsDeleting(true)
    try {
      await api.delete('/users/me/')
      localStorage.clear()
      window.location.href = '/login'
    } catch (err) {
      addToast({ title: 'Failed to delete account', description: err instanceof Error ? err.message : 'An error occurred', variant: 'error' })
      setIsDeleting(false)
    }
  }

  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-light tracking-tight">Settings</h1>
        <p className="mt-1 text-muted-foreground">Manage your account settings and preferences.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Update your personal information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar src={user?.avatar_url} alt={user?.full_name} size="lg" />
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif"
                className="hidden"
                onChange={handleAvatarUpload}
              />
              <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="gap-2">
                <Upload className="h-3.5 w-3.5" />
                Change Avatar
              </Button>
              <p className="mt-1 text-xs text-muted-foreground">JPG, PNG or GIF. Max 2MB.</p>
            </div>
          </div>
          <Separator />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="John Doe" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Professional Title</label>
              <Input value={professionalTitle} onChange={(e) => setProfessionalTitle(e.target.value)} placeholder="Software Engineer" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone</label>
              <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 123-4567" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <label className="text-sm font-medium">Location</label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="San Francisco, CA" />
            </div>
          </div>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>Update your account password</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Current Password</label>
            <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Enter current password" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">New Password</label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Confirm New Password</label>
            <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" />
          </div>
          <Button onClick={handleChangePassword} disabled={isChangingPassword || !currentPassword || !newPassword || !confirmPassword}>
            {isChangingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Change Password
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
          <CardDescription>Customize your experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Email Notifications</p>
              <p className="text-sm text-muted-foreground">Receive updates about your applications and analyses</p>
            </div>
            <Toggle checked={emailNotifications} onCheckedChange={setEmailNotifications} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Dark Mode</p>
              <p className="text-sm text-muted-foreground">
                Current: {theme === 'system' ? 'System' : theme === 'dark' ? 'Dark' : 'Light'}
              </p>
            </div>
            <Toggle checked={theme === 'dark'} onCheckedChange={(v) => setTheme(v ? 'dark' : 'light')} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-red-200 dark:border-red-900/50">
        <CardHeader>
          <CardTitle className="text-red-600 dark:text-red-400">Danger Zone</CardTitle>
          <CardDescription>Irreversible actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Delete Account</p>
              <p className="text-sm text-muted-foreground">Permanently delete your account and all data</p>
            </div>
            <Button variant="destructive" size="sm" onClick={() => setShowDeleteModal(true)} className="gap-2">
              <Trash2 className="h-3.5 w-3.5" />
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>

      <DeleteConfirmationModal
        open={showDeleteModal}
        onConfirm={handleDeleteAccount}
        onCancel={() => { setShowDeleteModal(false); setConfirmText('') }}
      />
    </div>
  )
}
