import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as authApi from '@/api/auth'
import { profile as profileApi, type ProfileRead, type ProfileUpdateInput } from '@/api/profile'
import { Avatar } from '@/components/Avatar'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { FormError, FormField, SelectField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { PageHeader, Section } from '@/components/PageHeader'
import { Skeleton } from '@/components/Skeleton'
import { ThemePicker } from '@/components/ThemeToggle'
import { useAuth } from '@/context/auth'
import { queryKeys, useProfileQuery } from '@/hooks/queries'
import { useDisplayIdentity } from '@/hooks/useDisplayName'
import type { IconName } from '@/lib/icons'
import { errorMessage } from '@/lib/errors'
import { fileToAvatarDataUrl } from '@/lib/image'
import { toast } from '@/lib/toast'

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary (little or no exercise)' },
  { value: 'light', label: 'Light (1-3 days a week)' },
  { value: 'moderate', label: 'Moderate (3-5 days a week)' },
  { value: 'active', label: 'Active (6-7 days a week)' },
  { value: 'very_active', label: 'Very active (hard daily training)' },
] as const

export function ProfilePage() {
  const { user, logout } = useAuth()
  const { data: profileData, isLoading } = useProfileQuery()
  const { name, avatarUrl } = useDisplayIdentity()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)

  async function handleLogout() {
    await logout()
    toast.info('You have been signed out')
    navigate('/', { replace: true })
  }

  return (
    <div>
      <PageHeader title="Profile" subtitle="Your account, personal details and preferences" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:items-start">
        <div className="flex flex-col gap-6">
          <Card className="p-6 flex flex-col items-center text-center">
            <AvatarUploader name={name} avatarUrl={avatarUrl} />
            <div className="text-[18px] font-extrabold text-text mt-4 capitalize">{name}</div>
            <div className="text-[13px] text-muted mt-0.5 break-all">{user?.email}</div>
            <div className="flex items-center gap-1.5 mt-3">
              {user?.is_verified ? (
                <Badge icon="checkCircle" className="text-success bg-success-soft">Verified</Badge>
              ) : (
                <Badge icon="mail" className="text-warning bg-warning-soft">Unverified</Badge>
              )}
              {user?.role === 'admin' ? <Badge icon="shield" className="text-balance bg-balance-soft">Admin</Badge> : null}
            </div>
          </Card>

          <Section title="Appearance">
            <Card className="p-4">
              <ThemePicker />
            </Card>
          </Section>

          <Section title="Shortcuts">
            <div className="flex flex-col gap-2.5">
              <NavRow icon="target" label="Nutrition goals" to="/nutrition" />
              <NavRow icon="bookmark" label="Saved meals" to="/nutrition/meals" />
              <NavRow icon="journal" label="Symptom journal" to="/journal" />
              {user?.role === 'admin' ? <NavRow icon="shield" label="Admin console" to="/admin" /> : null}
            </div>
          </Section>
        </div>

        <div className="flex flex-col gap-6">
          <Section
            title="Personal info"
            action={
              !editing && !isLoading ? (
                <button type="button" onClick={() => setEditing(true)} className="press inline-flex items-center gap-1.5 text-[13px] font-bold text-primary cursor-pointer">
                  <Icon name="edit" size={14} /> Edit
                </button>
              ) : null
            }
          >
            {isLoading ? (
              <Card className="p-4 flex flex-col gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-5" />
                ))}
              </Card>
            ) : editing && profileData ? (
              // Keyed form: starts from the saved profile every time it opens (no syncing effect needed).
              <ProfileForm initial={profileData} onDone={() => setEditing(false)} />
            ) : (
              <Card className="overflow-hidden">
                <ProfileRow label="Full name" value={profileData?.full_name || 'Not set'} />
                <ProfileRow
                  label="Date of birth"
                  value={profileData?.date_of_birth ? new Date(profileData.date_of_birth + 'T00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Not set'}
                />
                <ProfileRow label="Height" value={profileData?.height_cm ? `${profileData.height_cm} cm` : 'Not set'} />
                <ProfileRow label="Activity level" value={ACTIVITY_LEVELS.find((a) => a.value === profileData?.activity_level)?.label.split(' (')[0] ?? 'Not set'} />
                <ProfileRow label="Time zone" value={profileData?.timezone ?? 'UTC'} last />
              </Card>
            )}
          </Section>

          <Section title="Account & security">
            <Card className="overflow-hidden">
              <PasswordResetRow email={user?.email ?? ''} />
              <button type="button" onClick={handleLogout} className="press w-full flex items-center gap-3 px-4 py-4 hover:bg-rose-soft text-left cursor-pointer group">
                <span className="w-9 h-9 rounded-xl bg-rose-soft flex items-center justify-center">
                  <Icon name="logOut" size={17} className="text-rose" />
                </span>
                <div className="flex-1">
                  <div className="text-[14px] font-bold text-rose">Sign out</div>
                  <div className="text-[12px] text-muted">End your session on this device</div>
                </div>
              </button>
            </Card>
          </Section>
        </div>
      </div>
    </div>
  )
}

function AvatarUploader({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  const queryClient = useQueryClient()
  const inputRef = useRef<HTMLInputElement>(null)

  const upload = useMutation({
    mutationFn: async (file: File) => profileApi.uploadAvatar(await fileToAvatarDataUrl(file)),
    onSuccess: (p) => queryClient.setQueryData(queryKeys.profile, p),
    meta: { successMessage: 'Profile photo updated 📸' },
  })
  const remove = useMutation({
    mutationFn: profileApi.removeAvatar,
    onSuccess: (p) => queryClient.setQueryData(queryKeys.profile, p),
    meta: { successMessage: 'Profile photo removed' },
  })

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-picking the same file
    if (file) upload.mutate(file)
  }

  const busy = upload.isPending || remove.isPending

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <div className={busy ? 'opacity-50 transition-opacity' : ''}>
          <Avatar label={name} src={avatarUrl} size={104} />
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="press absolute -bottom-1.5 -right-1.5 w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center shadow-float border-[3px] border-card cursor-pointer"
          aria-label="Change profile photo"
        >
          <Icon name="camera" size={17} />
        </button>
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onFile} />
      </div>
      {avatarUrl ? (
        <button type="button" onClick={() => remove.mutate()} disabled={busy} className="press text-[12.5px] font-bold text-muted hover:text-rose cursor-pointer">
          Remove photo
        </button>
      ) : (
        <span className="text-[12px] text-muted">JPG, PNG or WebP</span>
      )}
    </div>
  )
}

function ProfileForm({ initial, onDone }: { initial: ProfileRead; onDone: () => void }) {
  const queryClient = useQueryClient()
  const [fullName, setFullName] = useState(initial.full_name ?? '')
  const [dob, setDob] = useState(initial.date_of_birth ?? '')
  const [heightCm, setHeightCm] = useState(initial.height_cm ? String(initial.height_cm) : '')
  const [activityLevel, setActivityLevel] = useState(initial.activity_level ?? '')
  const [timezone, setTimezone] = useState(initial.timezone || 'UTC')
  const [error, setError] = useState<string | null>(null)
  const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone

  const mutation = useMutation({
    mutationFn: () => {
      const updates: ProfileUpdateInput = { timezone }
      if (fullName.trim()) updates.full_name = fullName.trim()
      if (dob) updates.date_of_birth = dob
      if (heightCm) updates.height_cm = Number(heightCm)
      if (activityLevel) updates.activity_level = activityLevel
      return profileApi.update(updates)
    },
    onSuccess: (p) => {
      queryClient.setQueryData(queryKeys.profile, p)
      onDone()
    },
    onError: (err) => setError(errorMessage(err)),
    meta: { successMessage: 'Profile saved', inlineError: true },
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    mutation.mutate()
  }

  return (
    <Card className="p-4 sm:p-5">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <FormError message={error} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="fullName" label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={120} autoComplete="name" />
          <FormField id="dob" label="Date of birth" type="date" value={dob} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setDob(e.target.value)} />
          <FormField id="height" label="Height (cm)" type="number" inputMode="numeric" min={50} max={260} value={heightCm} onChange={(e) => setHeightCm(e.target.value)} hint="Used to calculate your BMI" />
          <SelectField id="activity" label="Activity level" value={activityLevel} onChange={(e) => setActivityLevel(e.target.value)}>
            <option value="">Not set</option>
            {ACTIVITY_LEVELS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </SelectField>
        </div>
        <FormField
          id="tz"
          label="Time zone"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          hint={
            timezone !== browserTz ? (
              <button type="button" onClick={() => setTimezone(browserTz)} className="text-primary font-semibold cursor-pointer">
                Use this device's time zone ({browserTz})
              </button>
            ) : undefined
          }
        />
        <div className="flex gap-2.5 justify-end">
          <Button variant="secondary" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Save changes
          </Button>
        </div>
      </form>
    </Card>
  )
}

function PasswordResetRow({ email }: { email: string }) {
  const mutation = useMutation({
    mutationFn: () => authApi.requestPasswordReset(email),
    meta: { successMessage: `Password reset link sent to ${email}` },
  })
  return (
    <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
      <span className="w-9 h-9 rounded-xl bg-primary-soft flex items-center justify-center">
        <Icon name="lock" size={17} className="text-primary" />
      </span>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-bold text-text">Password</div>
        <div className="text-[12px] text-muted">We'll email you a secure link to choose a new one</div>
      </div>
      <Button variant="secondary" size="sm" onClick={() => mutation.mutate()} loading={mutation.isPending} disabled={mutation.isSuccess}>
        {mutation.isSuccess ? 'Link sent' : 'Change'}
      </Button>
    </div>
  )
}

function Badge({ icon, className, children }: { icon: IconName; className: string; children: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[11.5px] font-bold px-2.5 py-1 rounded-full ${className}`}>
      <Icon name={icon} size={12} strokeWidth={2.5} />
      {children}
    </span>
  )
}

function ProfileRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 px-4 py-3.5 ${last ? '' : 'border-b border-border'}`}>
      <span className="text-[13.5px] font-semibold text-muted">{label}</span>
      <span className="text-[13.5px] font-bold text-text text-right truncate">{value}</span>
    </div>
  )
}

function NavRow({ icon, label, to }: { icon: IconName; label: string; to: string }) {
  return (
    <Link to={to} className="press flex items-center justify-between bg-card border border-border rounded-2xl px-4 py-3 shadow-card hover:border-border-strong">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-balance-soft flex items-center justify-center">
          <Icon name={icon} size={17} className="text-balance" />
        </div>
        <span className="text-[13.5px] font-bold text-text">{label}</span>
      </div>
      <Icon name="chevronRight" size={17} className="text-muted" />
    </Link>
  )
}
