import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Spinner } from './LoadingScreen'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft'
  size?: 'sm' | 'md'
  fullWidth?: boolean
  loading?: boolean
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-primary text-white hover:bg-primary-strong shadow-[0_6px_16px_-6px_var(--color-primary)]',
  secondary: 'bg-card text-text border border-border hover:border-border-strong',
  ghost: 'bg-transparent text-muted hover:text-text hover:bg-subtle',
  danger: 'bg-rose text-white hover:opacity-90',
  soft: 'bg-primary-soft text-primary hover:opacity-90',
}

const sizeClasses = {
  sm: 'rounded-xl px-3.5 py-2 text-[13px]',
  md: 'rounded-2xl px-5 py-3.5 text-[14.5px]',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth,
  loading,
  className = '',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading
  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        'press font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer',
        sizeClasses[size],
        variantClasses[variant],
        fullWidth ? 'w-full' : '',
        isDisabled ? 'opacity-50 pointer-events-none' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {loading ? <Spinner className={variant === 'primary' || variant === 'danger' ? '' : 'border-primary/25 border-t-primary'} /> : children}
    </button>
  )
}
