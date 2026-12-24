import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { water } from '@/api/tracking'
import { Avatar } from '@/components/Avatar'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import { Icon } from '@/components/Icon'
import { LogRow } from '@/components/LogRow'
import { Section } from '@/components/PageHeader'
import { ProgressRing } from '@/components/ProgressRing'
import { QuoteCard } from '@/components/QuoteCard'
import { Skeleton, SkeletonRows, SkeletonTrackerCard } from '@/components/Skeleton'
import { TrackerCard } from '@/components/TrackerCard'
import {
  queryKeys,
  useExerciseQuery,
  useMealLogsQuery,
  useMoodQuery,
  useSleepQuery,
  useSymptomsQuery,
  useWaterQuery,
  useWeightQuery,
} from '@/hooks/queries'
import { useDisplayIdentity } from '@/hooks/useDisplayName'
import { useTrackerSummaries } from '@/hooks/useTrackerSummaries'
import { durationHoursMinutes, formatDayTime, greeting, relativeTime } from '@/lib/date'
import type { IconName } from '@/lib/icons'
import { JOURNAL_THEME, MOOD_LABELS, SEVERITY_LABELS } from '@/lib/trackerTheme'

export function DashboardPage() {
  const { firstName, name, avatarUrl } = useDisplayIdentity()
  const { summaries, isLoading } = useTrackerSummaries()
  const queryClient = useQueryClient()

  const quickWater = useMutation({
    mutationFn: () => water.create(250, new Date().toISOString()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.water }),
    meta: { successMessage: '+250 ml of water logged 💧' },
  })

  const completed = summaries.filter((s) => s.hasLoggedToday).length
  const total = summaries.length
  const percent = Math.round((completed / total) * 100)
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6 lg:mb-8">
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-semibold text-muted">{today}</div>
          <h1 className="text-[24px] lg:text-[30px] font-extrabold tracking-tight text-text leading-tight capitalize truncate">
            {greeting()}, <span className="text-grad-brand">{firstName}</span> <span className="inline-block origin-bottom-right animate-[pop_0.6s_ease-out]">👋</span>
          </h1>
        </div>
        <Link to="/profile" className="hidden sm:block lg:hidden">
          <Avatar label={name} src={avatarUrl} size={46} />
        </Link>
      </div>

      <div className="grid gap-4 lg:gap-5 lg:grid-cols-3 mb-8">
        {/* Hero: today's check-ins */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-[24px] p-5 sm:p-6 text-white bg-grad-brand glow-brand">
          <div className="absolute -right-10 -top-16 w-56 h-56 rounded-full bg-white/12" aria-hidden="true" />
          <div className="absolute right-24 -bottom-20 w-44 h-44 rounded-full bg-white/10" aria-hidden="true" />
          <div className="absolute -left-16 -bottom-24 w-56 h-56 rounded-full bg-[#FFB300]/25 blur-2xl" aria-hidden="true" />
          <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
            {isLoading ? (
              <Skeleton className="w-[112px] h-[112px] rounded-full opacity-40" />
            ) : (
              <ProgressRing percent={percent} size={112} strokeWidth={10} color="#fff" trackColor="rgba(255,255,255,0.22)">
                <span className="text-[28px] font-extrabold leading-none">{completed}</span>
                <span className="text-[11px] font-semibold text-white/80 mt-1">of {total} today</span>
              </ProgressRing>
            )}
            <div className="flex-1 min-w-0">
              <div className="text-[12px] font-bold uppercase tracking-wider text-white/75">Today's check-ins</div>
              <div className="text-[19px] sm:text-[21px] font-extrabold mt-1 leading-snug">
                {completed === total ? 'Everything logged. Great work! 🎉' : completed === 0 ? "Let's get today started" : `${total - completed} more to complete your day`}
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                <HeroAction onClick={() => quickWater.mutate()} disabled={quickWater.isPending} icon="droplet" label="+250 ml water" />
                <HeroAction to="/nutrition/log" icon="fork" label="Log meal" />
                <HeroAction to="/track/mood" icon="smile" label="Mood check-in" />
              </div>
            </div>
          </div>
        </div>

        <TodayAtAGlance />
      </div>

      <QuoteCard className="mb-8" />

      <Section
        title="Your trackers"
        className="mb-8"
        action={
          <Link to="/track" className="text-[13px] font-bold text-primary hover:underline">
            See all
          </Link>
        }
      >
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => <SkeletonTrackerCard key={i} />)
            : summaries.map((s) => <TrackerCard key={s.key} tracker={s} variant="grid" />)}
        </div>
      </Section>

      <div className="grid gap-5 lg:grid-cols-3">
        <Section title="Recent activity" className="lg:col-span-2">
          <RecentActivity />
        </Section>
        <Section title="Journal">
          <JournalPreview />
        </Section>
      </div>
    </div>
  )
}

function HeroAction({ icon, label, to, onClick, disabled }: { icon: IconName; label: string; to?: string; onClick?: () => void; disabled?: boolean }) {
  const cls =
    'press inline-flex items-center gap-1.5 rounded-xl bg-white/18 hover:bg-white/28 backdrop-blur px-3.5 py-2 text-[13px] font-bold text-white cursor-pointer disabled:opacity-60'
  if (to) {
    return (
      <Link to={to} className={cls}>
        <Icon name={icon} size={15} />
        {label}
      </Link>
    )
  }
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cls}>
      <Icon name={icon} size={15} />
      {label}
    </button>
  )
}

function TodayAtAGlance() {
  const { summaries, isLoading } = useTrackerSummaries()
  const pick = (key: string) => summaries.find((s) => s.key === key)!

  return (
    <Card className="p-5">
      <div className="text-[13px] font-bold text-text uppercase tracking-wide mb-4">At a glance</div>
      <div className="flex flex-col gap-4">
        {(['water', 'nutrition', 'exercise', 'sleep'] as const).map((key) => {
          const s = pick(key)
          return (
            <Link key={key} to={s.route} className="group flex items-center gap-3">
              <span className={`w-9 h-9 rounded-xl ${s.gradClass} ${s.glowClass} flex items-center justify-center shrink-0`}>
                <Icon name={s.icon} size={17} className="text-white" strokeWidth={2.3} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-bold text-text group-hover:text-primary transition-colors">{s.label}</span>
                  {isLoading ? <Skeleton className="h-3 w-16" /> : <span className="text-[12px] font-semibold text-muted truncate">{s.valueText}</span>}
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-track overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-700"
                    style={{ width: `${s.percent ?? 0}%`, background: `linear-gradient(90deg, color-mix(in oklab, ${s.color} 55%, white), ${s.color})` }}
                  />
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </Card>
  )
}

interface ActivityItem {
  id: string
  at: string
  icon: IconName
  textClass: string
  bgClass: string
  title: string
  detail: string
  to: string
}

function RecentActivity() {
  const waterQ = useWaterQuery()
  const sleepQ = useSleepQuery()
  const exerciseQ = useExerciseQuery()
  const weightQ = useWeightQuery()
  const moodQ = useMoodQuery()
  const mealsQ = useMealLogsQuery()

  const isLoading = [waterQ, sleepQ, exerciseQ, weightQ, moodQ, mealsQ].some((q) => q.isLoading)

  const items: ActivityItem[] = [
    ...(waterQ.data ?? []).slice(0, 5).map((l) => ({
      id: `w-${l.id}`, at: l.logged_at, icon: 'droplet' as const, textClass: 'text-primary', bgClass: 'bg-primary-soft',
      title: `${l.amount_ml.toLocaleString()} ml water`, detail: 'Hydration', to: '/track/water',
    })),
    ...(mealsQ.data ?? []).slice(0, 5).map((l) => ({
      id: `m-${l.id}`, at: l.logged_at, icon: 'fork' as const, textClass: 'text-balance', bgClass: 'bg-balance-soft',
      title: `${l.name} · ${Math.round(l.total_nutrition.calories_kcal)} kcal`, detail: `${l.items.length} item${l.items.length === 1 ? '' : 's'}`, to: '/nutrition',
    })),
    ...(sleepQ.data ?? []).slice(0, 3).map((l) => {
      const d = durationHoursMinutes(l.sleep_start, l.sleep_end)
      return {
        id: `s-${l.id}`, at: l.sleep_end, icon: 'moon' as const, textClass: 'text-lavender', bgClass: 'bg-lavender-soft',
        title: `Slept ${d.hours}h ${d.minutes}m`, detail: l.quality_rating ? `Quality ${l.quality_rating}/5` : 'Sleep', to: '/track/sleep',
      }
    }),
    ...(exerciseQ.data ?? []).slice(0, 3).map((l) => ({
      id: `e-${l.id}`, at: l.logged_at, icon: 'activity' as const, textClass: 'text-success', bgClass: 'bg-success-soft',
      title: `${l.activity_type} · ${l.duration_minutes} min`, detail: l.intensity ? `${l.intensity} intensity` : 'Exercise', to: '/track/exercise',
    })),
    ...(weightQ.data ?? []).slice(0, 3).map((l) => ({
      id: `k-${l.id}`, at: l.logged_at, icon: 'trend' as const, textClass: 'text-warning', bgClass: 'bg-warning-soft',
      title: `${Number(l.weight_kg)} kg`, detail: 'Weigh-in', to: '/track/weight',
    })),
    ...(moodQ.data ?? []).slice(0, 3).map((l) => ({
      id: `o-${l.id}`, at: l.logged_at, icon: 'smile' as const, textClass: 'text-rose', bgClass: 'bg-rose-soft',
      title: `Feeling ${MOOD_LABELS[l.mood_rating - 1].toLowerCase()}`, detail: l.notes || 'Mood check-in', to: '/track/mood',
    })),
  ]
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 6)

  return (
    <Card className="overflow-hidden">
      {isLoading ? (
        <SkeletonRows count={5} />
      ) : items.length === 0 ? (
        <EmptyState icon="sparkle" tone="primary" title="Nothing logged yet" subtitle="Your latest entries across every tracker will show up here." compact />
      ) : (
        items.map((item) => (
          <Link key={item.id} to={item.to} className="block">
            <LogRow
              icon={item.icon}
              iconClass={item.textClass}
              bgClass={item.bgClass}
              primaryText={item.title}
              secondaryText={<span className="capitalize">{item.detail}</span>}
              meta={<span title={formatDayTime(item.at)}>{relativeTime(item.at)}</span>}
            />
          </Link>
        ))
      )}
    </Card>
  )
}

function JournalPreview() {
  const { data, isLoading } = useSymptomsQuery()
  const latest = (data ?? []).slice(0, 3)

  return (
    <Card className="p-5 flex flex-col h-full">
      {isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      ) : latest.length === 0 ? (
        <div className="flex flex-col items-center text-center py-2">
          <span className={`w-12 h-12 rounded-2xl ${JOURNAL_THEME.gradClass} ${JOURNAL_THEME.glowClass} flex items-center justify-center mb-3`}>
            <Icon name="journal" size={22} className="text-white" />
          </span>
          <div className="text-[14px] font-bold text-text">Keep a symptom journal</div>
          <div className="text-[12.5px] text-muted mt-1 mb-4">Note headaches, allergies or anything unusual to spot patterns.</div>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 mb-4">
          {latest.map((e) => (
            <li key={e.id} className="flex items-start gap-3">
              <span className="mt-1.5 w-2 h-2 rounded-full bg-teal shrink-0" />
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold text-text truncate">{e.title}</div>
                <div className="text-[12px] text-muted">
                  {e.severity ? `${SEVERITY_LABELS[e.severity - 1]} · ` : ''}
                  {relativeTime(e.logged_at)}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link
        to="/journal"
        className="press mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-grad-teal glow-teal text-white px-4 py-2.5 text-[13px] font-bold hover:brightness-110"
      >
        <Icon name={latest.length ? 'journal' : 'plus'} size={15} />
        {latest.length ? 'Open journal' : 'Add first entry'}
      </Link>
    </Card>
  )
}
