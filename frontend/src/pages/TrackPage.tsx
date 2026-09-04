import { TrackerCard } from '@/components/TrackerCard'
import { useTrackerSummaries } from '@/hooks/useTrackerSummaries'

export function TrackPage() {
  const { summaries, isLoading } = useTrackerSummaries()

  return (
    <div className="px-5 pt-6 pb-6">
      <div className="text-[21px] font-bold text-text mb-0.5">Track</div>
      <div className="text-[13.5px] text-muted mb-6">Log and review every part of your day</div>

      <div className={`flex flex-col gap-2.5 transition-opacity ${isLoading ? 'opacity-50' : ''}`}>
        {summaries.map((s) => (
          <TrackerCard key={s.key} tracker={s} variant="list" />
        ))}
      </div>
    </div>
  )
}
