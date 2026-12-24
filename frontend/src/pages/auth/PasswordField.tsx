import { useState, type InputHTMLAttributes } from 'react'
import { inputClass } from '@/components/FormField'
import { Icon } from '@/components/Icon'

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  showStrength?: boolean
}

function strength(pw: string): { score: number; label: string; color: string } {
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  const levels = [
    { label: 'Too short', color: 'var(--color-rose)' },
    { label: 'Weak', color: 'var(--color-rose)' },
    { label: 'Fair', color: 'var(--color-warning)' },
    { label: 'Good', color: 'var(--color-primary)' },
    { label: 'Strong', color: 'var(--color-success)' },
    { label: 'Very strong', color: 'var(--color-success)' },
  ]
  if (pw.length < 8) score = 0
  return { score, ...levels[score] }
}

export function PasswordField({ label, id, showStrength, value, ...rest }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  const pw = String(value ?? '')
  const s = strength(pw)
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[12.5px] font-semibold text-muted">
        {label}
      </label>
      <div className="relative">
        <input id={id} type={visible ? 'text' : 'password'} value={value} className={`${inputClass} pr-11`} {...rest} />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-text cursor-pointer"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} size={17} />
        </button>
      </div>
      {showStrength && pw ? (
        <div className="flex items-center gap-2.5 mt-0.5" aria-live="polite">
          <div className="flex-1 grid grid-cols-5 gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <span key={i} className="h-1.5 rounded-full transition-colors" style={{ background: i <= s.score ? s.color : 'var(--color-track)' }} />
            ))}
          </div>
          <span className="text-[11.5px] font-bold w-[72px] text-right" style={{ color: s.color }}>
            {s.label}
          </span>
        </div>
      ) : null}
    </div>
  )
}
