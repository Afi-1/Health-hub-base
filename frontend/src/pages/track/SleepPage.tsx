import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { sleep } from '@/api/tracking'
import { Button } from '@/components/Button'
import { EmptyState } from '@/components/EmptyState'
import { FormError, FormField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { LogRow } from '@/components/LogRow'
import { PageHeader } from '@/components/PageHeader'
import { ChipGroup, GroupedHistory, TrackerHero, TrackerPageLayout } from '@/components/TrackerPageLayout'
import { queryKeys, useSleepQuery } from '@/hooks/queries'
import { durationHoursMinutes, formatTime, isoToLocalInput, localInputToIso, nowLocalInputValue } from '@/lib/date'
import { errorMessage } from '@/lib/errors'
import { DEFAULT_SLEEP_GOAL_HOURS } from '@/lib/trackerTheme'

const QUALITY = [1, 2, 3, 4, 5] as const
type Quality = (typeof QUALITY)[number]

function defaultBedtime() {
  const d = new Date()
  d.setHours(d.getHours() - 8)
  return isoToLocalInput(d.toISOString())
}

export function SleepPage() {
  const { data: logs, isLoading } = useSleepQuery()
  const queryClient = useQueryClient()

  const [start, setStart] = useState(defaultBedtime)
  const [end, setEnd] = useState(nowLocalInputValue)
  const [quality, setQuality] = useState<Quality | null>(null)
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () => sleep.create(localInputToIso(start), localInputToIso(end), quality),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sleep })
      setQuality(null)
    },
    onError: (err) => setError(errorMessage(err)),
    meta: { successMessage: 'Sleep logged 🌙', inlineError: true },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => sleep.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sleep }),
    meta: { successMessage: 'Entry removed' },
  })

  const latest = (logs ?? [])[0]
  const latestDuration = latest ? durationHoursMinutes(latest.sleep_start, latest.sleep_end) : null
  const preview = start && end ? durationHoursMinutes(localInputToIso(start), localInputToIso(end)) : null
  const previewValid = !!preview && preview.totalHours > 0 && preview.totalHours < 24
  const last7 = (logs ?? []).slice(0, 7)
  const avg = last7.length
    ? last7.reduce((s, l) => s + durationHoursMinutes(l.sleep_start, l.sleep_end).totalHours, 0) / last7.length
    : null

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!previewValid) {
      setError('Wake-up time must be after bedtime (and within 24 hours).')
      return
    }
    createMutation.mutate()
  }

  return (
    <TrackerPageLayout
      header={<PageHeader title="Sleep" subtitle={`Most adults need around ${DEFAULT_SLEEP_GOAL_HOURS} hours a night`} back="/track" />}
      hero={
        <TrackerHero
          bgClass="bg-lavender-soft"
          icon={<Icon name="moon" size={26} className="text-lavender" />}
          value={latestDuration ? `${latestDuration.hours}h ${latestDuration.minutes}m` : '-'}
          caption={latest ? `Last session · goal ${DEFAULT_SLEEP_GOAL_HOURS}h` : 'No sleep logged yet'}
        >
          {avg !== null ? (
            <div className="mt-4 pt-4 border-t border-border flex justify-between text-[12.5px]">
              <span className="text-muted font-semibold">Average of last {last7.length}</span>
              <span className="font-bold text-text">{avg.toFixed(1)} h</span>
            </div>
          ) : null}
        </TrackerHero>
      }
      formTitle="Log sleep"
      form={
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormError message={error} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <FormField id="bed" label="Went to bed" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} required />
            <FormField id="wake" label="Woke up" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} required />
          </div>
          {previewValid ? (
            <div className="text-[12.5px] font-semibold text-lavender bg-lavender-soft rounded-xl px-3.5 py-2.5">
              That's {preview!.hours}h {preview!.minutes}m of sleep
            </div>
          ) : null}
          <ChipGroup
            label="Quality (optional)"
            options={QUALITY}
            value={quality}
            onChange={setQuality}
            activeClass="bg-lavender text-white border-lavender"
          />
          <Button type="submit" loading={createMutation.isPending} fullWidth>
            Save sleep
          </Button>
        </form>
      }
      history={
        <GroupedHistory
          items={logs}
          isLoading={isLoading}
          dateOf={(l) => l.sleep_end}
          empty={<EmptyState icon="moon" tone="lavender" title="No sleep logged yet" subtitle="Record last night's sleep to start seeing your rest patterns." />}
          renderItem={(log) => {
            const d = durationHoursMinutes(log.sleep_start, log.sleep_end)
            return (
              <LogRow
                key={log.id}
                icon="moon"
                iconClass="text-lavender"
                bgClass="bg-lavender-soft"
                primaryText={`${d.hours}h ${d.minutes}m`}
                secondaryText={`${formatTime(log.sleep_start)} → ${formatTime(log.sleep_end)}`}
                meta={log.quality_rating ? <span className="text-warning" aria-label={`Quality ${log.quality_rating} of 5`}>{'★'.repeat(log.quality_rating)}</span> : undefined}
                onDelete={() => deleteMutation.mutate(log.id)}
                isDeleting={deleteMutation.isPending && deleteMutation.variables === log.id}
              />
            )
          }}
        />
      }
    />
  )
}
