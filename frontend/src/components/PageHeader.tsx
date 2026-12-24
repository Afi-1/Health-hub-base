import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from './Icon'

interface PageHeaderProps {
  title: string
  subtitle?: ReactNode
  /** Show a back button. A string navigates there; `true` goes back in history. */
  back?: string | true
  actions?: ReactNode
  eyebrow?: ReactNode
}

export function PageHeader({ title, subtitle, back, actions, eyebrow }: PageHeaderProps) {
  const navigate = useNavigate()
  return (
    <div className="flex items-start gap-3.5 mb-6 lg:mb-8">
      {back ? (
        <button
          type="button"
          onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}
          className="press mt-0.5 w-10 h-10 rounded-xl bg-card border border-border shadow-card flex items-center justify-center shrink-0 hover:border-border-strong cursor-pointer"
          aria-label="Back"
        >
          <Icon name="back" size={18} className="text-text" />
        </button>
      ) : null}
      <div className="flex-1 min-w-0">
        {eyebrow ? <div className="text-[12.5px] font-semibold text-muted mb-0.5">{eyebrow}</div> : null}
        <h1 className="text-[22px] lg:text-[28px] font-extrabold tracking-tight text-text leading-tight truncate">{title}</h1>
        {subtitle ? <div className="text-[13.5px] lg:text-[14.5px] text-muted mt-1">{subtitle}</div> : null}
      </div>
      {actions ? <div className="flex items-center gap-2 shrink-0">{actions}</div> : null}
    </div>
  )
}

interface SectionProps {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

export function Section({ title, action, children, className = '' }: SectionProps) {
  return (
    <section className={className}>
      <div className="flex items-center justify-between mb-3 min-h-7">
        <h2 className="text-[13px] font-bold text-text uppercase tracking-wide">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
