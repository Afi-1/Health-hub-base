import type { ReactNode } from 'react'
import type { IconName } from '@/lib/icons'
import { Illustration, type Tone } from './Illustration'

interface EmptyStateProps {
  icon: IconName
  title: string
  subtitle?: string
  tone?: Tone
  action?: ReactNode
  compact?: boolean
}

export function EmptyState({ icon, title, subtitle, tone = 'primary', action, compact }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center text-center px-6 animate-fade-in ${compact ? 'py-6' : 'py-10'}`}>
      <Illustration icon={icon} tone={tone} size={compact ? 112 : 148} />
      <div className="text-[15px] font-bold text-text mt-3 mb-1">{title}</div>
      {subtitle ? <div className="text-[13px] text-muted max-w-[300px] leading-relaxed">{subtitle}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
