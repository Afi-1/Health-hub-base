import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as authApi from '@/api/auth'
import { Button } from '@/components/Button'
import { useAuth } from '@/context/auth'
import { errorMessage } from '@/lib/errors'
import { AuthLayout } from './AuthLayout'

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const { user, refreshUser } = useAuth()
  const [status, setStatus] = useState<'pending' | 'success' | 'error'>(token ? 'pending' : 'error')
  const [error, setError] = useState<string | null>(token ? null : 'This verification link is missing its token.')
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current || !token) return
    ran.current = true
    authApi
      .verifyEmail(token)
      .then(() => {
        setStatus('success')
        // Refresh the signed-in user so the "unverified" banner disappears.
        refreshUser().catch(() => undefined)
      })
      .catch((err) => {
        setError(errorMessage(err, 'That verification link is invalid or has expired.'))
        setStatus('error')
      })
  }, [token, refreshUser])

  const next = user ? '/dashboard' : '/login'
  const nextLabel = user ? 'Continue to HealthHub' : 'Sign in'

  if (status === 'pending') {
    return <AuthLayout icon="mail" title="Verifying your email…" subtitle="One moment." />
  }

  if (status === 'error') {
    return (
      <AuthLayout icon="alert" title="Verification failed" subtitle={error ?? ''}>
        <p className="text-[13px] text-muted mb-4">You can request a fresh link from the banner on your dashboard.</p>
        <Link to={next}>
          <Button fullWidth>{nextLabel}</Button>
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout icon="checkCircle" title="Email verified 🎉" subtitle="Thanks. Your email is confirmed.">
      <Link to={next}>
        <Button fullWidth>{nextLabel}</Button>
      </Link>
    </AuthLayout>
  )
}
