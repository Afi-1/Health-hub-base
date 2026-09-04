import type { InputHTMLAttributes } from 'react'

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export function FormField({ label, id, className = '', ...rest }: FormFieldProps) {
  return (
    <label htmlFor={id} className="flex flex-col gap-2">
      <span className="text-[12.5px] font-semibold text-muted">{label}</span>
      <input
        id={id}
        className={`bg-card border border-border rounded-2xl px-4 py-3.5 text-[14.5px] text-text placeholder:text-muted focus:outline-none focus:border-primary ${className}`}
        {...rest}
      />
    </label>
  )
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div className="bg-rose-soft text-[13px] font-medium text-rose rounded-xl px-4 py-3 border border-rose/20">
      {message}
    </div>
  )
}
