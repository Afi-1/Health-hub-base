import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import * as authApi from '@/api/auth'
import { useAuth } from '@/context/auth'
import { toast } from '@/lib/toast'
import { Icon } from './Icon'

const DISMISS_KEY = 'healthhub-verify-banner-dismissed'

export function VerifyEmailBanner() {
  const { user } = useAuth()
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem(DISMISS_KEY) === '1')

  const resend = useMutation({
    mutationFn: () => authApi.requestVerification(user!.email),
    onSuccess: () => toast.success(`Verification link sent to ${user!.email}`),
  })

  if (!user || user.is_verified || dismissed) return null

  return (
    <div className="mb-5 flex items-center gap-3 rounded-2xl border border-border bg-warning-soft px-4 py-3 animate-fade-in">
      <Icon name="mail" size={18} className="text-warning shrink-0" />
      <div className="flex-1 min-w-0 text-[13px] text-text">
        <span className="font-bold">Confirm your email.</span>{' '}
        <span className="text-muted">We sent a link to {user.email}.</span>
      </div>
      <button
        type="button"
        onClick={() => resend.mutate()}
        disabled={resend.isPending || resend.isSuccess}
        className="press text-[12.5px] font-bold text-primary whitespace-nowrap disabled:opacity-50 cursor-pointer"
      >
        {resend.isSuccess ? 'Sent' : resend.isPending ? 'Sending…' : 'Resend'}
      </button>
      <button
        type="button"
        onClick={() => {
          sessionStorage.setItem(DISMISS_KEY, '1')
          setDismissed(true)
        }}
        className="press w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-text cursor-pointer"
        aria-label="Dismiss"
      >
        <Icon name="x" size={14} />
      </button>
    </div>
  )
}
