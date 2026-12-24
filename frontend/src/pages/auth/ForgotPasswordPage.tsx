import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import * as authApi from '@/api/auth'
import { Button } from '@/components/Button'
import { FormError, FormField } from '@/components/FormField'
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
      await authApi.requestPasswordReset(email.trim())
      setSent(true)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (sent) {
    return (
      <AuthLayout icon="mail" title="Check your email" subtitle={`If an account exists for ${email}, we've sent a link to reset your password. It expires in 1 hour.`}>
        <div className="flex flex-col gap-3">
          <Link to="/login">
            <Button fullWidth>Back to sign in</Button>
          </Link>
          <button type="button" onClick={() => setSent(false)} className="text-[13px] font-semibold text-muted hover:text-text cursor-pointer">
            Use a different email
          </button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout icon="lock" title="Forgot your password?" subtitle="Enter your email and we'll send you a reset link">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormError message={error} />
        <FormField id="email" label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <Button type="submit" fullWidth loading={isSubmitting} className="mt-1">
          Send reset link
        </Button>
      </form>
      <p className="text-[13.5px] text-muted text-center mt-8">
        <Link to="/login" className="font-bold text-primary hover:underline">
          ← Back to sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
