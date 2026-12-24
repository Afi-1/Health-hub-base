import { api } from './client'

export interface ProfileRead {
  full_name: string | null
  date_of_birth: string | null
  height_cm: number | null
  activity_level: string | null
  timezone: string
  profile_picture_url: string | null
  preferences: Record<string, unknown>
  wellness_goals: Record<string, unknown>
}

export interface ProfileUpdateInput {
  full_name?: string
  date_of_birth?: string
  height_cm?: number
  activity_level?: string
  timezone?: string
}

export const profile = {
  get: () => api.get<ProfileRead>('/profile/me'),
  update: (updates: ProfileUpdateInput) => api.patch<ProfileRead>('/profile/me', updates),
  uploadAvatar: (data_url: string) => api.put<ProfileRead>('/profile/me/avatar', { data_url }),
  removeAvatar: () => api.del<ProfileRead>('/profile/me/avatar'),
}
