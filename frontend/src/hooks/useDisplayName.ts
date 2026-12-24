import { useAuth } from '@/context/auth'
import { useProfileQuery } from './queries'

/** Friendly name + avatar for the signed-in user, falling back to the email prefix. */
export function useDisplayIdentity() {
  const { user } = useAuth()
  const { data: profile } = useProfileQuery()
  const emailName = user?.email.split('@')[0] ?? 'there'
  const name = profile?.full_name?.trim() || emailName
  return {
    name,
    firstName: name.split(/\s+/)[0],
    avatarUrl: profile?.profile_picture_url ?? null,
    email: user?.email ?? '',
  }
}
