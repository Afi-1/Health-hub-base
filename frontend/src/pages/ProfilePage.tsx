import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { profile as profileApi, type ProfileUpdateInput } from '@/api/profile'
import { Avatar } from '@/components/Avatar'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { FormError, FormField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { Spinner } from '@/components/LoadingScreen'
import { useAuth } from '@/context/AuthContext'
import { queryKeys, useProfileQuery } from '@/hooks/queries'
import { errorMessage } from '@/lib/errors'

const ACTIVITY_LEVELS = ['sedentary', 'light', 'moderate', 'active', 'very_active'] as const

export function ProfilePage() {
  const { user, logout } = useAuth()
  const { data: profileData, isLoading } = useProfileQuery()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const [editing, setEditing] = useState(false)
  const [fullName, setFullName] = useState('')
  const [heightCm, setHeightCm] = useState('')
  const [activityLevel, setActivityLevel] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (profileData) {
      setFullName(profileData.full_name ?? '')
      setHeightCm(profileData.height_cm ? String(profileData.height_cm) : '')
      setActivityLevel(profileData.activity_level ?? '')
    }
  }, [profileData])

  const updateMutation = useMutation({
    mutationFn: () => {
      const updates: ProfileUpdateInput = {}
      if (fullName) updates.full_name = fullName
      if (heightCm) updates.height_cm = Number(heightCm)
      if (activityLevel) updates.activity_level = activityLevel
      return profileApi.update(updates)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile })
      setEditing(false)
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const name = profileData?.full_name || user?.email.split('@')[0] || 'there'

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="px-5 pt-6 pb-8">
      <div className="text-[21px] font-bold text-text mb-5">Profile</div>

      <Card className="p-[18px] flex items-center gap-3.5 mb-5">
        <Avatar label={name} size={52} />
        <div className="min-w-0">
          <div className="text-[15.5px] font-bold text-text truncate">{name}</div>
          <div className="text-[12.5px] text-muted mt-0.5 truncate">{user?.email}</div>
          <div className="flex items-center gap-1.5 mt-1.5">
            {user?.is_verified ? (
              <span className="text-[11px] font-semibold text-success bg-success-soft px-2 py-0.5 rounded-full">Verified</span>
            ) : (
              <span className="text-[11px] font-semibold text-warning bg-warning-soft px-2 py-0.5 rounded-full">Unverified</span>
            )}
            {user?.role === 'admin' ? (
              <span className="text-[11px] font-semibold text-balance bg-balance-soft px-2 py-0.5 rounded-full">Admin</span>
            ) : null}
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[12px] font-bold text-muted uppercase tracking-wide">Personal Info</span>
        {!editing && !isLoading ? (
          <button type="button" onClick={() => setEditing(true)} className="text-[12.5px] font-semibold text-primary">
            Edit
          </button>
        ) : null}
      </div>

      {editing ? (
        <Card className="p-4 mb-5">
          <div className="flex flex-col gap-3.5">
            <FormError message={error} />
            <FormField id="fullName" label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <FormField id="height" label="Height (cm)" type="number" min={0} value={heightCm} onChange={(e) => setHeightCm(e.target.value)} />
            <label className="flex flex-col gap-2">
              <span className="text-[12.5px] font-semibold text-muted">Activity level</span>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
                className="bg-card border border-border rounded-2xl px-4 py-3.5 text-[14.5px] text-text focus:outline-none focus:border-primary"
              >
                <option value="">Not set</option>
                {ACTIVITY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex gap-2.5">
              <Button variant="secondary" fullWidth onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button fullWidth disabled={updateMutation.isPending} onClick={() => updateMutation.mutate()}>
                {updateMutation.isPending ? <Spinner /> : 'Save'}
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="overflow-hidden mb-5">
          <ProfileRow label="Full name" value={profileData?.full_name || 'Not set'} />
          <ProfileRow label="Height" value={profileData?.height_cm ? `${profileData.height_cm} cm` : 'Not set'} />
          <ProfileRow
            label="Activity level"
            value={profileData?.activity_level ? profileData.activity_level.replace('_', ' ') : 'Not set'}
            last
          />
        </Card>
      )}

      <div className="flex flex-col gap-2.5 mb-5">
        <NavRow icon="target" label="Nutrition Goals" to="/nutrition/goal" />
        <NavRow icon="bookmark" label="My Saved Meals" to="/nutrition/meals" />
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="press w-full flex items-center justify-center gap-2.5 py-[15px] bg-card rounded-[18px] shadow-card"
      >
        <Icon name="logOut" size={18} className="text-muted" />
        <span className="text-[14px] font-bold text-muted">Log Out</span>
      </button>
    </div>
  )
}

function ProfileRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-4 py-3.5 capitalize ${last ? '' : 'border-b border-border'}`}>
      <span className="text-[13.5px] font-semibold text-muted normal-case">{label}</span>
      <span className="text-[13.5px] font-bold text-text">{value}</span>
    </div>
  )
}

function NavRow({ icon, label, to }: { icon: 'target' | 'bookmark'; label: string; to: string }) {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate(to)} className="press flex items-center justify-between bg-card rounded-2xl px-4 py-3.5 shadow-card">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-balance-soft flex items-center justify-center">
          <Icon name={icon} size={17} className="text-balance" />
        </div>
        <span className="text-[13.5px] font-bold text-text">{label}</span>
      </div>
      <Icon name="chevronRight" size={17} className="text-muted" />
    </button>
  )
}
