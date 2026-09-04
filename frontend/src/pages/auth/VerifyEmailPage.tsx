import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as authApi from '@/api/auth'
import { errorMessage } from '@/lib/errors'
import { AuthLayout } from './AuthLayout'

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const [status, setStatus] = useState<'pending' | 'success' | 'error'>('pending')
  const [error, setError] = useState<string | null>(null)
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current || !token) return
    ran.current = true
    authApi
      .verifyEmail(token)
      .then(() => setStatus('success'))
      .catch((err) => {
        setError(errorMessage(err, 'That verification link is invalid or has expired.'))
        setStatus('error')
      })
  }, [token])

  if (!token) {
    return <AuthLayout title="Invalid link" subtitle="This verification link is missing its token." children={null} />
  }

  if (status === 'pending') {
    return <AuthLayout title="Verifying your email…" subtitle="One moment." children={null} />
  }

  if (status === 'error') {
    return (
      <AuthLayout title="Verification failed" subtitle={error ?? ''}>
        <Link to="/" className="text-[13.5px] font-semibold text-primary">
          Continue to app
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Email verified" subtitle="Thanks — your email is now confirmed.">
      <Link to="/" className="text-[13.5px] font-semibold text-primary">
        Continue to app
      </Link>
    </AuthLayout>
  )
}
