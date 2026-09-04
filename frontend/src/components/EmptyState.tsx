import { Icon, type IconName } from './Icon'

interface EmptyStateProps {
  icon: IconName
  title: string
  subtitle?: string
}

export function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center text-center py-10 px-6">
      <div className="w-14 h-14 rounded-2xl bg-[#EEF1F7] flex items-center justify-center mb-4">
        <Icon name={icon} size={24} className="text-muted" />
      </div>
      <div className="text-[14.5px] font-bold text-text mb-1">{title}</div>
      {subtitle ? <div className="text-[13px] text-muted">{subtitle}</div> : null}
    </div>
  )
}
