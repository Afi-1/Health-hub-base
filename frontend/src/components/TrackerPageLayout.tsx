import type { ReactNode } from 'react'
import { ACCENTS } from '@/lib/accents'
import { groupByDay } from '@/lib/date'
import { Card } from './Card'
import { Section } from './PageHeader'
import { SkeletonRows } from './Skeleton'

interface TrackerPageLayoutProps {
  header: ReactNode
  hero: ReactNode
  form: ReactNode
  formTitle: string
  history: ReactNode
  historyTitle?: string
  historyAction?: ReactNode
}

/** Two columns on desktop (summary + form | history), stacked on mobile. */
export function TrackerPageLayout({ header, hero, form, formTitle, history, historyTitle = 'History', historyAction }: TrackerPageLayoutProps) {
  return (
    <div>
      {header}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div className="flex flex-col gap-6 lg:sticky lg:top-8">
          {hero}
          <Section title={formTitle}>
            <Card className="p-4 sm:p-5">{form}</Card>
          </Section>
        </div>
        <Section title={historyTitle} action={historyAction}>
          {history}
        </Section>
      </div>
    </div>
  )
}

interface GroupedHistoryProps<T> {
  items: T[] | undefined
  isLoading: boolean
  dateOf: (item: T) => string
  renderItem: (item: T) => ReactNode
  empty: ReactNode
}

/** History list split into day cards ("Today", "Yesterday", "Mon, Dec 22"...). */
export function GroupedHistory<T>({ items, isLoading, dateOf, renderItem, empty }: GroupedHistoryProps<T>) {
  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <SkeletonRows count={5} />
      </Card>
    )
  }
  if (!items || items.length === 0) return <Card>{empty}</Card>

  return (
    <div className="flex flex-col gap-4">
      {groupByDay(items, dateOf).map(([heading, group]) => (
        <div key={heading}>
          <div className="text-[12px] font-bold text-muted mb-2 px-1">{heading}</div>
          <Card className="overflow-hidden">{group.map(renderItem)}</Card>
        </div>
      ))}
    </div>
  )
}

/** Big number + caption with a vivid gradient icon tile, used at the top of tracker pages. */
export function TrackerHero({
  icon,
  value,
  caption,
  bgClass,
  children,
}: {
  icon: ReactNode
  value: ReactNode
  caption: ReactNode
  bgClass: string
  children?: ReactNode
}) {
  const accent = ACCENTS[bgClass]
  return (
    <Card className="relative overflow-hidden p-5 shadow-card-lg">
      {accent ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-12 w-40 h-40 rounded-full opacity-20 blur-2xl"
          style={{ background: accent.color }}
        />
      ) : null}
      <div className="relative flex items-center gap-4">
        <div
          className={`w-14 h-14 rounded-2xl ${accent ? `${accent.grad} ${accent.glow} [&_svg]:text-white` : bgClass} flex items-center justify-center shrink-0`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-[30px] font-extrabold text-text leading-none tracking-tight">{value}</div>
          <div className="text-[13px] text-muted font-semibold mt-1.5">{caption}</div>
        </div>
      </div>
      <div className="relative">{children}</div>
    </Card>
  )
}

/** A row of toggle chips (intensity, quality, severity...). */
export function ChipGroup<T extends string | number>({
  options,
  value,
  onChange,
  activeClass,
  label,
  render,
}: {
  options: readonly T[]
  value: T | null
  onChange: (v: T | null) => void
  activeClass: string
  label: string
  render?: (v: T) => ReactNode
}) {
  return (
    <div>
      <span className="text-[12.5px] font-semibold text-muted">{label}</span>
      <div className="flex gap-2 mt-1.5" role="radiogroup" aria-label={label}>
        {options.map((opt) => {
          const active = value === opt
          return (
            <button
              key={String(opt)}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(active ? null : opt)}
              className={`press flex-1 py-2.5 rounded-xl text-[13px] font-bold capitalize border cursor-pointer ${
                active ? activeClass : 'bg-subtle text-muted border-transparent hover:text-text'
              }`}
            >
              {render ? render(opt) : String(opt)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
