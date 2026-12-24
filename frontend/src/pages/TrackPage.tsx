import { Link } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { PageHeader, Section } from '@/components/PageHeader'
import { SkeletonTrackerCard } from '@/components/Skeleton'
import { TrackerCard } from '@/components/TrackerCard'
import { useSymptomsQuery } from '@/hooks/queries'
import { useTrackerSummaries } from '@/hooks/useTrackerSummaries'
import { relativeTime } from '@/lib/date'
import { JOURNAL_THEME } from '@/lib/trackerTheme'

export function TrackPage() {
  const { summaries, isLoading } = useTrackerSummaries()
  const symptomsQ = useSymptomsQuery()
  const lastEntry = symptomsQ.data?.[0]

  return (
    <div>
      <PageHeader title="Track" subtitle="Log and review every part of your day" />

      <Section title="Daily habits" className="mb-8">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => <SkeletonTrackerCard key={i} variant="list" />)
            : summaries.map((s) => <TrackerCard key={s.key} tracker={s} variant="list" />)}
        </div>
      </Section>

      <Section title="Health notes">
        <Link
          to="/journal"
          className="press group flex items-center gap-4 bg-card border border-border rounded-[20px] shadow-card p-4 hover:-translate-y-0.5 hover:shadow-card-lg md:max-w-[calc(50%-6px)] xl:max-w-[calc(33.333%-8px)]"
        >
          <div className={`w-[48px] h-[48px] rounded-2xl ${JOURNAL_THEME.bgClass} flex items-center justify-center shrink-0`}>
            <Icon name="journal" size={22} className={JOURNAL_THEME.textClass} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[14.5px] font-bold text-text">{JOURNAL_THEME.label}</div>
            <div className="text-[12.5px] text-muted font-medium truncate">
              {lastEntry ? `Last entry: ${lastEntry.title} · ${relativeTime(lastEntry.logged_at)}` : 'Record symptoms, severity and notes'}
            </div>
          </div>
          <Icon name="chevronRight" size={18} className="text-muted shrink-0" />
        </Link>
      </Section>
    </div>
  )
}
