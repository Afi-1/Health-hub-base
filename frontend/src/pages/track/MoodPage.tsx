import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { mood } from '@/api/tracking'
import { Button } from '@/components/Button'
import { EmptyState } from '@/components/EmptyState'
import { FormError, TextAreaField } from '@/components/FormField'
import { LogRow } from '@/components/LogRow'
import { PageHeader } from '@/components/PageHeader'
import { GroupedHistory, TrackerHero, TrackerPageLayout } from '@/components/TrackerPageLayout'
import { queryKeys, useMoodQuery } from '@/hooks/queries'
import { formatTime, isWithinLastNDays } from '@/lib/date'
import { errorMessage } from '@/lib/errors'
import { MOOD_EMOJI, MOOD_LABELS } from '@/lib/trackerTheme'

export function MoodPage() {
  const { data: logs, isLoading } = useMoodQuery()
  const queryClient = useQueryClient()

  const [rating, setRating] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () => mood.create(rating!, notes.trim() || null, new Date().toISOString()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mood })
      setRating(null)
      setNotes('')
    },
    onError: (err) => setError(errorMessage(err)),
    meta: { successMessage: 'Mood saved. Thanks for checking in 💛', inlineError: true },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => mood.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.mood }),
    meta: { successMessage: 'Entry removed' },
  })

  const week = (logs ?? []).filter((l) => isWithinLastNDays(l.logged_at, 7))
  const avg = week.length ? week.reduce((s, l) => s + l.mood_rating, 0) / week.length : null

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    createMutation.mutate()
  }

  return (
    <TrackerPageLayout
      header={<PageHeader title="Mood" subtitle="A quick daily check-in helps you notice patterns" back="/track" />}
      hero={
        <TrackerHero
          bgClass="bg-rose-soft"
          icon={<span className="text-[28px]">{avg !== null ? MOOD_EMOJI[Math.round(avg) - 1] : '🙂'}</span>}
          value={avg !== null ? `${avg.toFixed(1)} / 5` : '-'}
          caption={avg !== null ? `Average this week · ${week.length} check-in${week.length === 1 ? '' : 's'}` : 'No check-ins this week'}
        />
      }
      formTitle="How are you feeling?"
      form={
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormError message={error} />
          <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Mood">
            {MOOD_LABELS.map((label, i) => {
              const value = i + 1
              const selected = rating === value
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setRating(value)}
                  className={`press py-3 rounded-2xl text-center border-2 cursor-pointer ${
                    selected ? 'bg-rose-soft border-rose' : 'bg-subtle border-transparent hover:border-border-strong'
                  }`}
                >
                  <div className={`text-[26px] leading-none ${selected ? 'animate-pop' : ''}`}>{MOOD_EMOJI[i]}</div>
                  <div className={`text-[11px] font-bold mt-1.5 ${selected ? 'text-rose' : 'text-muted'}`}>{label}</div>
                </button>
              )
            })}
          </div>
          <TextAreaField
            id="notes"
            label="Note (optional)"
            placeholder="What's on your mind?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            maxLength={1000}
          />
          <Button type="submit" loading={createMutation.isPending} disabled={rating === null} fullWidth>
            Save check-in
          </Button>
        </form>
      }
      history={
        <GroupedHistory
          items={logs}
          isLoading={isLoading}
          dateOf={(l) => l.logged_at}
          empty={<EmptyState icon="smile" tone="rose" title="No check-ins yet" subtitle="Pick the face that matches how you feel right now." />}
          renderItem={(log) => (
            <LogRow
              key={log.id}
              icon="smile"
              iconClass="text-rose"
              bgClass="bg-rose-soft"
              primaryText={`${MOOD_EMOJI[log.mood_rating - 1]}  ${MOOD_LABELS[log.mood_rating - 1]}`}
              secondaryText={log.notes ? `${formatTime(log.logged_at)} · ${log.notes}` : formatTime(log.logged_at)}
              onDelete={() => deleteMutation.mutate(log.id)}
              isDeleting={deleteMutation.isPending && deleteMutation.variables === log.id}
            />
          )}
        />
      }
    />
  )
}
