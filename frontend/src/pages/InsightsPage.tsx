import { useMemo, useState, type ReactElement } from 'react'
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import type { Tone } from '@/components/Illustration'
import { PageHeader } from '@/components/PageHeader'
import { SegmentedControl } from '@/components/SegmentedControl'
import { SkeletonChart } from '@/components/Skeleton'
import { StatTile } from '@/components/StatTile'
import { useTheme } from '@/context/theme'
import {
  useExerciseQuery,
  useMealLogsQuery,
  useMoodQuery,
  useNutritionGoalQuery,
  useSleepQuery,
  useWaterQuery,
  useWeightQuery,
} from '@/hooks/queries'
import { avgByDay, lastByDay, sumByDay } from '@/lib/charts'
import { durationHoursMinutes, lastNDayKeys } from '@/lib/date'
import type { IconName } from '@/lib/icons'
import { DEFAULT_EXERCISE_GOAL_MINUTES, DEFAULT_SLEEP_GOAL_HOURS, DEFAULT_WATER_GOAL_ML, MOOD_LABELS } from '@/lib/trackerTheme'

type Range = '7' | '30'

/** Resolve theme CSS variables to concrete colours for SVG attributes (re-read on theme change). */
function useThemeColors() {
  const { resolved } = useTheme()
  return useMemo(() => {
    const css = getComputedStyle(document.documentElement)
    const v = (name: string) => css.getPropertyValue(`--color-${name}`).trim()
    return {
      primary: v('primary'),
      balance: v('balance'),
      lavender: v('lavender'),
      success: v('success'),
      warning: v('warning'),
      rose: v('rose'),
      muted: v('muted'),
      text: v('text'),
      grid: v('border-strong'),
      card: v('card'),
      cursor: v('subtle'),
    }
    // `resolved` is the trigger: the CSS variables change when the theme class flips.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved])
}

function shortDay(key: string, range: Range) {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return range === '7'
    ? date.toLocaleDateString('en-US', { weekday: 'short' })
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const fmt = (n: number, digits = 0) => n.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits })

export default function InsightsPage() {
  const [range, setRange] = useState<Range>('7')
  const days = useMemo(() => lastNDayKeys(Number(range)), [range])
  const c = useThemeColors()

  const mealLogsQ = useMealLogsQuery()
  const waterQ = useWaterQuery()
  const sleepQ = useSleepQuery()
  const exerciseQ = useExerciseQuery()
  const weightQ = useWeightQuery()
  const moodQ = useMoodQuery()
  const goalQ = useNutritionGoalQuery()

  const calories = sumByDay(mealLogsQ.data ?? [], (l) => l.logged_at, (l) => l.total_nutrition.calories_kcal, days)
  const waterMl = sumByDay(waterQ.data ?? [], (l) => l.logged_at, (l) => l.amount_ml, days)
  const sleepH = sumByDay(sleepQ.data ?? [], (l) => l.sleep_end, (l) => durationHoursMinutes(l.sleep_start, l.sleep_end).totalHours, days)
  const exerciseMin = sumByDay(exerciseQ.data ?? [], (l) => l.logged_at, (l) => l.duration_minutes, days)
  const weightKg = lastByDay(weightQ.data ?? [], (l) => l.logged_at, (l) => l.weight_kg, days)
  const moodAvg = avgByDay(moodQ.data ?? [], (l) => l.logged_at, (l) => l.mood_rating, days)

  const calGoal = goalQ.data?.calories_kcal ?? null
  const rows = days.map((key, i) => ({
    key,
    label: shortDay(key, range),
    calories: Math.round(calories[i]),
    water: waterMl[i],
    sleep: sleepH[i] > 0 ? Math.round(sleepH[i] * 10) / 10 : null,
    exercise: exerciseMin[i],
    weight: weightKg[i],
    mood: moodAvg[i] !== null ? Math.round(moodAvg[i]! * 10) / 10 : null,
  }))

  const avgOf = (vals: (number | null)[], skipZero = true) => {
    const xs = vals.filter((v): v is number => v !== null && (!skipZero || v > 0))
    return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null
  }
  const weights = weightKg.filter((v): v is number => v !== null)
  const weightDelta = weights.length >= 2 ? weights[weights.length - 1] - weights[0] : null
  const avgCal = avgOf(calories)
  const avgSleep = avgOf(sleepH)
  const avgMood = avgOf(moodAvg)
  const totalExercise = exerciseMin.reduce((a, b) => a + b, 0)

  const label = `last ${range} days`

  return (
    <div>
      <PageHeader
        title="Insights"
        subtitle={`Your patterns over the ${label}`}
        actions={
          <SegmentedControl<Range>
            ariaLabel="Time range"
            value={range}
            onChange={setRange}
            options={[
              { value: '7', label: '7 days' },
              { value: '30', label: '30 days' },
            ]}
          />
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 lg:mb-8">
        <StatTile label="Avg calories" value={avgCal !== null ? fmt(avgCal) : '-'} sub={avgCal !== null ? `kcal on logged days` : 'no meals logged'} icon="fork" textClass="text-balance" bgClass="bg-balance-soft" />
        <StatTile label="Avg sleep" value={avgSleep !== null ? `${fmt(avgSleep, 1)} h` : '-'} sub={`goal ${DEFAULT_SLEEP_GOAL_HOURS} h`} icon="moon" textClass="text-lavender" bgClass="bg-lavender-soft" />
        <StatTile label="Active minutes" value={fmt(totalExercise)} sub={label} icon="activity" textClass="text-success" bgClass="bg-success-soft" />
        <StatTile
          label="Weight change"
          value={weightDelta !== null ? `${weightDelta >= 0 ? '+' : ''}${fmt(weightDelta, 1)} kg` : '-'}
          sub={avgMood !== null ? `avg mood ${fmt(avgMood, 1)} / 5` : label}
          icon="trend"
          textClass="text-warning"
          bgClass="bg-warning-soft"
        />
      </div>

      <div className="grid gap-4 lg:gap-5 lg:grid-cols-2">
        <ChartCard
          title="Calories"
          summary={avgCal !== null ? `avg ${fmt(avgCal)} kcal` : undefined}
          isLoading={mealLogsQ.isLoading}
          hasData={calories.some((v) => v > 0)}
          empty={{ icon: 'fork', tone: 'balance', text: 'No meals logged in this period' }}
          table={rows.map((r) => [r.label, r.calories ? `${fmt(r.calories)} kcal` : '-'])}
          tableNote={calGoal ? `Daily goal: ${fmt(calGoal)} kcal` : undefined}
        >
          <BarChart data={rows} margin={{ top: 18, right: 8, left: -8, bottom: 0 }} barCategoryGap="22%">
            <Axes c={c} />
            <Tooltip cursor={{ fill: c.cursor }} content={(p) => <ChartTooltip active={p.active} payload={p.payload} label={p.label} unit="kcal" color={c.balance} />} />
            <Bar dataKey="calories" name="Calories" fill={c.balance} radius={[4, 4, 0, 0]} maxBarSize={24} />
            {calGoal ? <GoalLine y={calGoal} label={`Goal ${fmt(calGoal)}`} c={c} /> : null}
          </BarChart>
        </ChartCard>

        <ChartCard
          title="Water"
          summary={avgOf(waterMl) !== null ? `avg ${fmt(avgOf(waterMl)!)} ml` : undefined}
          isLoading={waterQ.isLoading}
          hasData={waterMl.some((v) => v > 0)}
          empty={{ icon: 'droplet', tone: 'primary', text: 'No water logged in this period' }}
          table={rows.map((r) => [r.label, r.water ? `${fmt(r.water)} ml` : '-'])}
          tableNote={`Daily goal: ${fmt(DEFAULT_WATER_GOAL_ML)} ml`}
        >
          <BarChart data={rows} margin={{ top: 18, right: 8, left: -8, bottom: 0 }} barCategoryGap="22%">
            <Axes c={c} />
            <Tooltip cursor={{ fill: c.cursor }} content={(p) => <ChartTooltip active={p.active} payload={p.payload} label={p.label} unit="ml" color={c.primary} />} />
            <Bar dataKey="water" name="Water" fill={c.primary} radius={[4, 4, 0, 0]} maxBarSize={24} />
            <GoalLine y={DEFAULT_WATER_GOAL_ML} label={`Goal ${fmt(DEFAULT_WATER_GOAL_ML)}`} c={c} />
          </BarChart>
        </ChartCard>

        <ChartCard
          title="Sleep"
          summary={avgSleep !== null ? `avg ${fmt(avgSleep, 1)} h` : undefined}
          isLoading={sleepQ.isLoading}
          hasData={sleepH.some((v) => v > 0)}
          empty={{ icon: 'moon', tone: 'lavender', text: 'No sleep logged in this period' }}
          table={rows.map((r) => [r.label, r.sleep !== null ? `${fmt(r.sleep, 1)} h` : '-'])}
          tableNote={`Goal: ${DEFAULT_SLEEP_GOAL_HOURS} h`}
        >
          <ComposedChart data={rows} margin={{ top: 18, right: 8, left: -8, bottom: 0 }}>
            <Axes c={c} domain={[0, (max: number) => Math.max(10, Math.ceil(max))]} />
            <Tooltip cursor={{ stroke: c.grid, strokeWidth: 1 }} content={(p) => <ChartTooltip active={p.active} payload={p.payload} label={p.label} unit="h" color={c.lavender} digits={1} />} />
            <Area type="monotone" dataKey="sleep" stroke="none" fill={c.lavender} fillOpacity={0.1} connectNulls />
            <GoalLine y={DEFAULT_SLEEP_GOAL_HOURS} label={`Goal ${DEFAULT_SLEEP_GOAL_HOURS} h`} c={c} />
            <Line
              type="monotone"
              dataKey="sleep"
              name="Sleep"
              stroke={c.lavender}
              strokeWidth={2}
              connectNulls
              dot={{ r: 4, fill: c.lavender, stroke: c.card, strokeWidth: 2 }}
              activeDot={{ r: 6, fill: c.lavender, stroke: c.card, strokeWidth: 2 }}
            />
          </ComposedChart>
        </ChartCard>

        <ChartCard
          title="Exercise"
          summary={`${fmt(totalExercise)} min total`}
          isLoading={exerciseQ.isLoading}
          hasData={exerciseMin.some((v) => v > 0)}
          empty={{ icon: 'activity', tone: 'success', text: 'No workouts in this period' }}
          table={rows.map((r) => [r.label, r.exercise ? `${r.exercise} min` : '-'])}
          tableNote={`Daily goal: ${DEFAULT_EXERCISE_GOAL_MINUTES} min`}
        >
          <BarChart data={rows} margin={{ top: 18, right: 8, left: -8, bottom: 0 }} barCategoryGap="22%">
            <Axes c={c} />
            <Tooltip cursor={{ fill: c.cursor }} content={(p) => <ChartTooltip active={p.active} payload={p.payload} label={p.label} unit="min" color={c.success} />} />
            <Bar dataKey="exercise" name="Exercise" fill={c.success} radius={[4, 4, 0, 0]} maxBarSize={24} />
            <GoalLine y={DEFAULT_EXERCISE_GOAL_MINUTES} label={`Goal ${DEFAULT_EXERCISE_GOAL_MINUTES} min`} c={c} />
          </BarChart>
        </ChartCard>

        <ChartCard
          title="Weight"
          summary={weightDelta !== null ? `${weightDelta >= 0 ? '+' : ''}${fmt(weightDelta, 1)} kg` : undefined}
          isLoading={weightQ.isLoading}
          hasData={weights.length > 0}
          empty={{ icon: 'trend', tone: 'warning', text: 'No weigh-ins in this period' }}
          table={rows.map((r) => [r.label, r.weight !== null ? `${fmt(r.weight, 1)} kg` : '-'])}
        >
          <ComposedChart data={rows} margin={{ top: 18, right: 8, left: -8, bottom: 0 }}>
            <Axes c={c} domain={[(min: number) => Math.floor(min - 1), (max: number) => Math.ceil(max + 1)]} />
            <Tooltip cursor={{ stroke: c.grid, strokeWidth: 1 }} content={(p) => <ChartTooltip active={p.active} payload={p.payload} label={p.label} unit="kg" color={c.warning} digits={1} />} />
            <Line
              type="monotone"
              dataKey="weight"
              name="Weight"
              stroke={c.warning}
              strokeWidth={2}
              connectNulls
              dot={{ r: 4, fill: c.warning, stroke: c.card, strokeWidth: 2 }}
              activeDot={{ r: 6, fill: c.warning, stroke: c.card, strokeWidth: 2 }}
            />
          </ComposedChart>
        </ChartCard>

        <ChartCard
          title="Mood"
          summary={avgMood !== null ? `avg ${fmt(avgMood, 1)} / 5` : undefined}
          isLoading={moodQ.isLoading}
          hasData={moodAvg.some((v) => v !== null)}
          empty={{ icon: 'smile', tone: 'rose', text: 'No mood check-ins in this period' }}
          table={rows.map((r) => [r.label, r.mood !== null ? `${fmt(r.mood, 1)} · ${MOOD_LABELS[Math.round(r.mood) - 1]}` : '-'])}
        >
          <BarChart data={rows} margin={{ top: 18, right: 8, left: -8, bottom: 0 }} barCategoryGap="22%">
            <Axes c={c} domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} />
            <Tooltip
              cursor={{ fill: c.cursor }}
              content={(p) => <ChartTooltip active={p.active} payload={p.payload} label={p.label} color={c.rose} digits={1} format={(v) => `${fmt(v, 1)} · ${MOOD_LABELS[Math.round(v) - 1]}`} />}
            />
            <Bar dataKey="mood" name="Mood" fill={c.rose} radius={[4, 4, 0, 0]} maxBarSize={24} />
          </BarChart>
        </ChartCard>
      </div>
    </div>
  )
}

type Colors = ReturnType<typeof useThemeColors>
type DomainBound = number | ((v: number) => number)

/** Shared recessive grid + axes: 1px solid hairlines, muted tick text. */
function Axes({ c, domain, ticks }: { c: Colors; domain?: [DomainBound, DomainBound]; ticks?: number[] }) {
  return (
    <>
      <CartesianGrid vertical={false} stroke={c.grid} strokeOpacity={0.6} />
      <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: c.muted, fontSize: 11, fontWeight: 600 }} interval="preserveStartEnd" minTickGap={8} />
      <YAxis
        tickLine={false}
        axisLine={false}
        tick={{ fill: c.muted, fontSize: 11, fontWeight: 600 }}
        width={44}
        domain={domain}
        ticks={ticks}
        allowDecimals={false}
        tickFormatter={(v: number) => (v >= 10_000 ? `${Math.round(v / 1000)}K` : v.toLocaleString('en-US'))}
      />
    </>
  )
}

/** Dashed 1.5px target line in the secondary text colour, named with its number. */
function GoalLine({ y, label, c }: { y: number; label: string; c: Colors }) {
  return (
    <ReferenceLine
      y={y}
      stroke={c.muted}
      strokeWidth={1.5}
      strokeDasharray="6 4"
      ifOverflow="extendDomain"
      label={{ value: label, position: 'insideTopRight', fill: c.muted, fontSize: 11, fontWeight: 700, dy: -14 }}
    />
  )
}

interface ChartTooltipProps {
  active?: boolean
  payload?: ReadonlyArray<{ value?: unknown; type?: string }>
  label?: unknown
  unit?: string
  color: string
  digits?: number
  format?: (v: number) => string
}

function ChartTooltip({ active, payload, label, unit, color, digits = 0, format }: ChartTooltipProps) {
  const point = payload?.find((p) => p.value !== null && p.value !== undefined && p.type !== 'none')
  if (!active || !point) return null
  const value = Number(point.value)
  return (
    <div className="bg-elevated border border-border rounded-xl shadow-float px-3 py-2 text-[12.5px]">
      <div className="font-semibold text-muted mb-0.5">{String(label ?? '')}</div>
      <div className="flex items-center gap-2 font-bold text-text">
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
        {format ? format(value) : `${fmt(value, digits)}${unit ? ` ${unit}` : ''}`}
      </div>
    </div>
  )
}

interface ChartCardProps {
  title: string
  summary?: string
  isLoading: boolean
  hasData: boolean
  empty: { icon: IconName; tone: Tone; text: string }
  table: [string, string][]
  tableNote?: string
  children: ReactElement
}

function ChartCard({ title, summary, isLoading, hasData, empty, table, tableNote, children }: ChartCardProps) {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h2 className="text-[15px] font-bold text-text">{title}</h2>
          {summary && hasData ? <div className="text-[12.5px] font-semibold text-muted">{summary}</div> : null}
        </div>
        {hasData ? (
          <SegmentedControl<'chart' | 'table'>
            ariaLabel={`${title} view`}
            value={view}
            onChange={setView}
            options={[
              { value: 'chart', label: 'Chart' },
              { value: 'table', label: 'Table' },
            ]}
          />
        ) : null}
      </div>
      {isLoading ? (
        <SkeletonChart height={220} />
      ) : !hasData ? (
        <EmptyState icon={empty.icon} tone={empty.tone} title={empty.text} subtitle="Log entries and your trend will appear here." compact />
      ) : view === 'chart' ? (
        <div className="h-[220px] -mx-1" role="img" aria-label={`${title} chart. Switch to the table view for exact values.`}>
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="max-h-[220px] overflow-y-auto rounded-xl border border-border">
          <table className="w-full text-[13px]">
            <thead className="sticky top-0 bg-subtle">
              <tr>
                <th className="text-left font-bold text-muted px-3 py-2">Day</th>
                <th className="text-right font-bold text-muted px-3 py-2">{title}</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {[...table].reverse().map(([day, value]) => (
                <tr key={day} className="border-t border-border">
                  <td className="px-3 py-2 font-semibold text-text">{day}</td>
                  <td className="px-3 py-2 text-right text-text">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {tableNote ? <div className="px-3 py-2 text-[12px] text-muted border-t border-border">{tableNote}</div> : null}
        </div>
      )}
    </Card>
  )
}
