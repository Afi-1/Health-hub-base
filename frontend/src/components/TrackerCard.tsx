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
      <Card onClick={() => navigate(tracker.route)} className="p-3.5">
        <div className={`w-[34px] h-[34px] rounded-[11px] ${tracker.bgClass} flex items-center justify-center mb-2.5`}>
          <Icon name={tracker.icon} size={17} className={tracker.textClass} />
        </div>
        <div className="text-[12.5px] font-bold text-text mb-0.5">{tracker.label}</div>
        <div className="text-[11px] text-muted font-medium mb-2 leading-snug min-h-[28px]">{tracker.valueText}</div>
        {tracker.percent !== null ? <ProgressBar percent={tracker.percent} color={tracker.barColor} /> : null}
      </Card>
    )
  }

  return (
    <Card onClick={() => navigate(tracker.route)} className="p-4 flex items-center gap-3.5">
      <div className={`w-[46px] h-[46px] rounded-2xl ${tracker.bgClass} flex items-center justify-center shrink-0`}>
        <Icon name={tracker.icon} size={21} className={tracker.textClass} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[14.5px] font-bold text-text mb-0.5">{tracker.label}</div>
        <div className="text-[12.5px] text-muted font-medium mb-2">{tracker.valueText}</div>
        {tracker.percent !== null ? <ProgressBar percent={tracker.percent} color={tracker.barColor} /> : null}
      </div>
      <Icon name="chevronRight" size={18} className="text-muted shrink-0" />
    </Card>
  )
}
