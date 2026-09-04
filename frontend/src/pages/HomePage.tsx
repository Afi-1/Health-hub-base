import { Link } from 'react-router-dom'
import { Avatar } from '@/components/Avatar'
import { Icon } from '@/components/Icon'
import { ProgressRing } from '@/components/ProgressRing'
import { TrackerCard } from '@/components/TrackerCard'
import { useAuth } from '@/context/AuthContext'
import { useTrackerSummaries } from '@/hooks/useTrackerSummaries'
import { greeting } from '@/lib/date'

export function HomePage() {
  const { user } = useAuth()
  const { summaries, isLoading } = useTrackerSummaries()

  const completedCount = summaries.filter((s) => s.hasLoggedToday).length
  const totalCount = summaries.length
  const completedPercent = Math.round((completedCount / totalCount) * 100)
  const name = user?.email.split('@')[0] ?? 'there'

  return (
    <div className="px-5 pt-6 pb-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-[13px] font-semibold text-muted">{greeting()}</div>
          <div className="text-[21px] font-bold text-text mt-0.5 capitalize">{name}</div>
        </div>
        <Link to="/profile">
          <Avatar label={name} />
        </Link>
      </div>

      <div className="bg-card rounded-[22px] p-5 flex items-center gap-4 shadow-card-lg mb-4">
        <ProgressRing percent={completedPercent} size={96} strokeWidth={9} color="var(--color-balance)" trackColor="var(--color-balance-soft)">
          <span className="text-2xl font-extrabold text-text leading-none">{completedCount}</span>
          <span className="text-[10px] font-semibold text-muted mt-0.5">of {totalCount}</span>
        </ProgressRing>
        <div className="flex-1 min-w-0">
          <div className="text-[12px] font-bold text-balance uppercase tracking-wide">Today's Check-ins</div>
          <div className="text-[15px] font-semibold text-text mt-1.5 leading-snug">
            {completedCount === totalCount ? 'Everything logged today' : `${totalCount - completedCount} more to go`}
          </div>
          <div className="text-[13px] text-muted mt-0.5">Track a habit below to fill it in</div>
        </div>
      </div>

      <div className="flex gap-2.5 mb-6">
        <Link
          to="/track/water"
          className="press flex-1 bg-primary rounded-2xl py-3.5 px-3.5 flex items-center justify-center gap-2"
        >
          <Icon name="droplet" size={17} className="text-white" />
          <span className="text-[14px] font-bold text-white">Log Water</span>
        </Link>
        <Link
          to="/nutrition/log"
          className="press flex-1 bg-card border border-border rounded-2xl py-3.5 px-3.5 flex items-center justify-center gap-2"
        >
          <Icon name="fork" size={17} className="text-dark" />
          <span className="text-[14px] font-bold text-dark">Log Meal</span>
        </Link>
      </div>

      <div className="flex items-center justify-between mb-3">
        <span className="text-[13px] font-bold text-text">Today's Progress</span>
        <Link to="/track" className="text-[12.5px] font-semibold text-primary">
          See all
        </Link>
      </div>
      <div className={`grid grid-cols-2 gap-2.5 transition-opacity ${isLoading ? 'opacity-50' : ''}`}>
        {summaries.map((s) => (
          <TrackerCard key={s.key} tracker={s} variant="grid" />
        ))}
      </div>
    </div>
  )
}
