import { useNavigate } from 'react-router-dom'
import type { TrackerSummary } from '@/hooks/useTrackerSummaries'
import { Card } from './Card'
import { Icon } from './Icon'
import { ProgressBar } from './ProgressBar'

interface TrackerCardProps {
  tracker: TrackerSummary
  variant: 'grid' | 'list'
}

export function TrackerCard({ tracker, variant }: TrackerCardProps) {
  const navigate = useNavigate()

  if (variant === 'grid') {
    return (
      <Card onClick={() => navigate(tracker.route)} className="p-4 flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-[38px] h-[38px] rounded-[12px] ${tracker.bgClass} flex items-center justify-center`}>
            <Icon name={tracker.icon} size={18} className={tracker.textClass} />
          </div>
          {tracker.hasLoggedToday ? (
            <span className="w-5 h-5 rounded-full bg-success-soft flex items-center justify-center" title="Logged today">
              <Icon name="check" size={12} strokeWidth={3} className="text-success" />
            </span>
          ) : null}
        </div>
        <div className="text-[13.5px] font-bold text-text mb-0.5">{tracker.label}</div>
        <div className="text-[12px] text-muted font-medium mb-3 leading-snug min-h-[32px]">{tracker.valueText}</div>
        <div className="mt-auto">
          {tracker.percent !== null ? <ProgressBar percent={tracker.percent} color={tracker.color} /> : <div className="h-1.5" />}
        </div>
      </Card>
    )
  }

  return (
    <Card onClick={() => navigate(tracker.route)} className="p-4 flex items-center gap-3.5">
      <div className={`w-[48px] h-[48px] rounded-2xl ${tracker.bgClass} flex items-center justify-center shrink-0`}>
        <Icon name={tracker.icon} size={22} className={tracker.textClass} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-[14.5px] font-bold text-text">{tracker.label}</span>
          {tracker.hasLoggedToday ? (
            <span className="text-[10.5px] font-bold text-success bg-success-soft px-1.5 py-0.5 rounded-md">Today ✓</span>
          ) : null}
        </div>
        <div className="text-[12.5px] text-muted font-medium mb-2 truncate">{tracker.valueText}</div>
        {tracker.percent !== null ? <ProgressBar percent={tracker.percent} color={tracker.color} /> : null}
      </div>
      <Icon name="chevronRight" size={18} className="text-muted shrink-0" />
    </Card>
  )
}
