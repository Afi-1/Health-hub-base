import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import * as authApi from '@/api/auth'
import { Button } from '@/components/Button'
import { FormError } from '@/components/FormField'
import { errorMessage } from '@/lib/errors'
import { AuthLayout } from './AuthLayout'
import { PasswordField } from './PasswordField'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setIsSubmitting(true)
    try {
      await authApi.resetPassword(token, password)
      setDone(true)
    } catch (err) {
      setError(errorMessage(err, 'That reset link is invalid or has expired.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!token) {
    return (
      <AuthLayout icon="alert" title="Invalid link" subtitle="This password reset link is missing its token.">
        <Link to="/forgot-password">
          <Button fullWidth>Request a new link</Button>
        </Link>
      </AuthLayout>
    )
  }

  if (done) {
    return (
      <AuthLayout icon="checkCircle" title="Password updated" subtitle="You've been signed out everywhere else. Sign in with your new password.">
        <Link to="/login">
          <Button fullWidth>Sign in</Button>
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout icon="lock" title="Choose a new password" subtitle="Make it something you haven't used before">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormError message={error} />
        <PasswordField id="password" label="New password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} showStrength />
        <PasswordField id="confirm" label="Confirm new password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <Button type="submit" fullWidth loading={isSubmitting} className="mt-1">
          Update password
        </Button>
      </form>
    </AuthLayout>
  )
}
