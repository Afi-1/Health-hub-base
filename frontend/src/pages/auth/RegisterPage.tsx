import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/Button'
import { FormError, FormField } from '@/components/FormField'
import { useAuth } from '@/context/auth'
import { errorMessage } from '@/lib/errors'
import { toast } from '@/lib/toast'
import { AuthLayout } from './AuthLayout'
import { PasswordField } from './PasswordField'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setIsSubmitting(true)
    try {
      await register(email.trim(), password)
      toast.success('Account created! Check your inbox to confirm your email.')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(errorMessage(err, 'Could not create your account.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start building better daily habits. It's free.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormError message={error} />
        <FormField id="email" label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <PasswordField id="password" label="Password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} showStrength />
        <PasswordField
          id="confirm"
          label="Confirm password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          aria-invalid={!!confirm && confirm !== password}
        />
        {confirm && confirm !== password ? <div className="text-[12px] font-semibold text-rose -mt-2">Passwords don't match yet</div> : null}
        <Button type="submit" fullWidth loading={isSubmitting} className="mt-1">
          Create account
        </Button>
      </form>
      <p className="text-[13.5px] text-muted text-center mt-8">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
