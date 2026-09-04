import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import * as authApi from '@/api/auth'
import { Button } from '@/components/Button'
import { FormError, FormField } from '@/components/FormField'
import { Spinner } from '@/components/LoadingScreen'
import { errorMessage } from '@/lib/errors'
import { AuthLayout } from './AuthLayout'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await authApi.requestPasswordReset(email)
      setSent(true)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (sent) {
    return (
      <AuthLayout title="Check your email" subtitle="If that email exists, we've sent a reset link to it.">
        <Link to="/login" className="text-[13.5px] font-semibold text-primary">
          Back to sign in
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Reset your password" subtitle="Enter your email and we'll send you a reset link">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormError message={error} />
        <FormField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="submit" fullWidth disabled={isSubmitting} className="mt-2">
          {isSubmitting ? <Spinner /> : 'Send Reset Link'}
        </Button>
      </form>
      <p className="text-[13.5px] text-muted text-center mt-6">
        <Link to="/login" className="font-semibold text-primary">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
