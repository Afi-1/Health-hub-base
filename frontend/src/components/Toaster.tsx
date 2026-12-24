import { useEffect, useState } from 'react'
import { dismissToast, subscribeToasts, type Toast } from '@/lib/toast'
import { Icon } from './Icon'

const STYLES = {
  success: { icon: 'checkCircle', tone: 'text-success', bg: 'bg-success-soft' },
  error: { icon: 'alert', tone: 'text-rose', bg: 'bg-rose-soft' },
  info: { icon: 'info', tone: 'text-primary', bg: 'bg-primary-soft' },
} as const

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([])
  useEffect(() => subscribeToasts(setItems), [])

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+88px)] lg:bottom-6 lg:left-auto lg:right-6 z-[60] flex flex-col items-center lg:items-end gap-2 px-4"
    >
      {items.map((t) => {
        const s = STYLES[t.kind]
        return (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto animate-toast-in flex items-center gap-3 w-full max-w-[380px] bg-elevated border border-border rounded-2xl pl-3 pr-2 py-2.5 shadow-float"
          >
            <span className={`w-8 h-8 rounded-xl ${s.bg} flex items-center justify-center shrink-0`}>
              <Icon name={s.icon} size={16} className={s.tone} strokeWidth={2.3} />
            </span>
            <span className="flex-1 text-[13.5px] font-semibold text-text leading-snug">{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="press w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-text shrink-0"
              aria-label="Dismiss"
            >
              <Icon name="x" size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
