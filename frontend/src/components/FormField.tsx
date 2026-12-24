import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { Icon } from './Icon'

export const inputClass =
  'w-full bg-subtle border border-transparent rounded-xl px-3.5 py-3 text-[14px] text-text placeholder:text-muted focus:outline-none focus:border-primary focus:bg-card transition-colors'

interface FieldShellProps {
  label: string
  htmlFor?: string
  hint?: ReactNode
  children: ReactNode
}

function FieldShell({ label, htmlFor, hint, children }: FieldShellProps) {
  return (
    <label htmlFor={htmlFor} className="flex flex-col gap-1.5 min-w-0">
      <span className="text-[12.5px] font-semibold text-muted">{label}</span>
      {children}
      {hint ? <span className="text-[11.5px] text-muted">{hint}</span> : null}
    </label>
  )
}

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: ReactNode
}

export function FormField({ label, hint, id, className = '', ...rest }: FormFieldProps) {
  return (
    <FieldShell label={label} htmlFor={id} hint={hint}>
      <input id={id} className={`${inputClass} ${className}`} {...rest} />
    </FieldShell>
  )
}

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  hint?: ReactNode
}

export function TextAreaField({ label, hint, id, className = '', ...rest }: TextAreaFieldProps) {
  return (
    <FieldShell label={label} htmlFor={id} hint={hint}>
      <textarea id={id} className={`${inputClass} resize-none ${className}`} {...rest} />
    </FieldShell>
  )
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  hint?: ReactNode
  children: ReactNode
}

export function SelectField({ label, hint, id, className = '', children, ...rest }: SelectFieldProps) {
  return (
    <FieldShell label={label} htmlFor={id} hint={hint}>
      <div className="relative">
        <select id={id} className={`${inputClass} appearance-none pr-9 cursor-pointer ${className}`} {...rest}>
          {children}
        </select>
        <Icon name="chevronDown" size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
      </div>
    </FieldShell>
  )
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div role="alert" className="flex items-start gap-2.5 bg-rose-soft text-[13px] font-medium text-rose rounded-xl px-3.5 py-3 animate-fade-in">
      <Icon name="alert" size={16} className="shrink-0 mt-px" />
      <span>{message}</span>
    </div>
  )
}
