import { useNavigate } from 'react-router-dom'
import type { TrackerSummary } from '@/hooks/useTrackerSummaries'
import { Card } from './Card'
import { Icon } from './Icon'
import { ProgressBar } from './ProgressBar'

interface TrackerCardProps {
  tracker: TrackerSummary
  variant: 'grid' | 'list'
}

/** Soft blob of the tracker's colour in the card corner. */
function CornerGlow({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -right-8 -top-8 w-28 h-28 rounded-full opacity-[0.16] blur-xl"
      style={{ background: color }}
    />
  )
}

export function TrackerCard({ tracker, variant }: TrackerCardProps) {
  const navigate = useNavigate()

  if (variant === 'grid') {
    return (
      <Card onClick={() => navigate(tracker.route)} className="relative overflow-hidden p-4 flex flex-col">
        <CornerGlow color={tracker.color} />
        <div className="relative flex items-start justify-between mb-3">
          <div className={`w-[42px] h-[42px] rounded-[14px] ${tracker.gradClass} ${tracker.glowClass} flex items-center justify-center`}>
            <Icon name={tracker.icon} size={20} className="text-white" strokeWidth={2.3} />
          </div>
          {tracker.hasLoggedToday ? (
            <span className="w-6 h-6 rounded-full bg-grad-success glow-success flex items-center justify-center" title="Logged today">
              <Icon name="check" size={13} strokeWidth={3} className="text-white" />
            </span>
          ) : null}
        </div>
        <div className="relative text-[14px] font-extrabold text-text mb-0.5">{tracker.label}</div>
        <div className="relative text-[12px] text-muted font-semibold mb-3 leading-snug min-h-[32px]">{tracker.valueText}</div>
        <div className="relative mt-auto">
          {tracker.percent !== null ? <ProgressBar percent={tracker.percent} color={tracker.color} className="h-2" /> : <div className="h-2" />}
        </div>
      </Card>
    )
  }

  return (
    <Card onClick={() => navigate(tracker.route)} className="relative overflow-hidden p-4 flex items-center gap-3.5">
      <CornerGlow color={tracker.color} />
      <div className={`relative w-[50px] h-[50px] rounded-2xl ${tracker.gradClass} ${tracker.glowClass} flex items-center justify-center shrink-0`}>
        <Icon name={tracker.icon} size={23} className="text-white" strokeWidth={2.3} />
      </div>
      <div className="relative flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-[15px] font-extrabold text-text">{tracker.label}</span>
          {tracker.hasLoggedToday ? (
            <span className="text-[10.5px] font-bold text-white bg-grad-success px-1.5 py-0.5 rounded-md">Today ✓</span>
          ) : null}
        </div>
        <div className="text-[12.5px] text-muted font-semibold mb-2 truncate">{tracker.valueText}</div>
        {tracker.percent !== null ? <ProgressBar percent={tracker.percent} color={tracker.color} className="h-2" /> : null}
      </div>
      <Icon name="chevronRight" size={18} className="relative text-muted shrink-0" />
    </Card>
  )
}
