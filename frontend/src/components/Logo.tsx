interface LogoProps {
  size?: number
  withText?: boolean
  className?: string
}

/** HealthHub mark: a heart-pulse inside a gradient tile. */
export function Logo({ size = 36, withText = false, className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className="inline-flex items-center justify-center shrink-0 shadow-[0_8px_20px_-8px_var(--color-primary)]"
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.32,
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-lavender))',
        }}
      >
        <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
          <path d="M6.5 12h3l1.5-3 2 5 1.5-2h3" />
        </svg>
      </span>
      {withText ? <span className="text-[18px] font-extrabold tracking-tight text-text">HealthHub</span> : null}
    </span>
  )
}
