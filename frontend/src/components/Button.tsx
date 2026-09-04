import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  fullWidth?: boolean
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-primary text-white',
  secondary: 'bg-card text-dark border border-border',
  ghost: 'bg-transparent text-muted',
}

export function Button({ children, variant = 'primary', fullWidth, className = '', disabled, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={[
        'press rounded-2xl px-5 py-3.5 text-[14.5px] font-bold flex items-center justify-center gap-2',
        variantClasses[variant],
        fullWidth ? 'w-full' : '',
        disabled ? 'opacity-50 pointer-events-none' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  )
}
