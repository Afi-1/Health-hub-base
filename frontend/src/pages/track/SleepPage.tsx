import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { sleep } from '@/api/tracking'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { DetailHeader } from '@/components/DetailHeader'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { LogRow } from '@/components/LogRow'
import { Spinner } from '@/components/LoadingScreen'
import { queryKeys, useSleepQuery } from '@/hooks/queries'
import { durationHoursMinutes, formatDayTime, nowLocalInputValue, localInputToIso } from '@/lib/date'
import { errorMessage } from '@/lib/errors'
import { DEFAULT_SLEEP_GOAL_HOURS } from '@/lib/trackerTheme'

export function SleepPage() {
  const { data: logs, isLoading } = useSleepQuery()
  const queryClient = useQueryClient()

  const defaultStart = (() => {
    const d = new Date()
    d.setHours(d.getHours() - 8)
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
    return d.toISOString().slice(0, 16)
  })()

  const [start, setStart] = useState(defaultStart)
  const [end, setEnd] = useState(nowLocalInputValue())
  const [quality, setQuality] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () => sleep.create(localInputToIso(start), localInputToIso(end), quality),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sleep })
      setQuality(null)
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => sleep.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sleep }),
  })

  const latest = (logs ?? [])[0]
  const latestDuration = latest ? durationHoursMinutes(latest.sleep_start, latest.sleep_end) : null

  return (
    <div className="pb-8">
      <DetailHeader title="Sleep" backTo="/track" />

      <div className="px-5 pt-4">
        <Card className="p-5 flex items-center gap-4 shadow-card-lg mb-5">
          <div className="w-14 h-14 rounded-2xl bg-lavender-soft flex items-center justify-center shrink-0">
            <Icon name="moon" size={26} className="text-lavender" />
          </div>
          <div>
            <div className="text-[26px] font-extrabold text-text leading-none">
              {latestDuration ? `${latestDuration.hours}h ${latestDuration.minutes}m` : '—'}
            </div>
            <div className="text-[12.5px] text-muted font-semibold mt-1.5">
              Goal {DEFAULT_SLEEP_GOAL_HOURS}h · last logged session
            </div>
          </div>
        </Card>

        <div className="text-[12.5px] font-bold text-text mb-2.5">Log Sleep</div>
        <Card className="p-4 mb-6">
          <div className="flex flex-col gap-3.5">
            <FormError message={error} />
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-muted">Went to bed</span>
              <input
                type="datetime-local"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="bg-bg rounded-xl px-3.5 py-2.5 text-[13.5px] text-text focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-muted">Woke up</span>
              <input
                type="datetime-local"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="bg-bg rounded-xl px-3.5 py-2.5 text-[13.5px] text-text focus:outline-none"
              />
            </label>
            <div>
              <span className="text-[12px] font-semibold text-muted">Quality (optional)</span>
              <div className="flex gap-2 mt-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setQuality(quality === n ? null : n)}
                    className={`press flex-1 py-2 rounded-xl text-[13px] font-bold border ${
                      quality === n ? 'bg-lavender text-white border-lavender' : 'bg-bg text-muted border-transparent'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <Button
              onClick={() => {
                setError(null)
                createMutation.mutate()
              }}
              disabled={createMutation.isPending}
              fullWidth
            >
              {createMutation.isPending ? <Spinner /> : 'Save Sleep'}
            </Button>
          </div>
        </Card>

        <div className="text-[12.5px] font-bold text-text mb-2.5">History</div>
        <Card className="overflow-hidden">
          {isLoading ? (
            <div className="py-8 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[#EEF1F7] border-t-lavender animate-spin" />
            </div>
          ) : (logs ?? []).length === 0 ? (
            <EmptyState icon="moon" title="No sleep logged yet" subtitle="Log your first night above" />
          ) : (
            (logs ?? []).map((log) => {
              const d = durationHoursMinutes(log.sleep_start, log.sleep_end)
              return (
                <LogRow
                  key={log.id}
                  icon="moon"
                  iconClass="text-lavender"
                  bgClass="bg-lavender-soft"
                  primaryText={`${d.hours}h ${d.minutes}m${log.quality_rating ? ` · quality ${log.quality_rating}/5` : ''}`}
                  secondaryText={formatDayTime(log.sleep_start)}
                  onDelete={() => deleteMutation.mutate(log.id)}
                  isDeleting={deleteMutation.isPending && deleteMutation.variables === log.id}
                />
              )
            })
          )}
        </Card>
      </div>
    </div>
  )
}
