import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { mood } from '@/api/tracking'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { DetailHeader } from '@/components/DetailHeader'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormField'
import { LogRow } from '@/components/LogRow'
import { Spinner } from '@/components/LoadingScreen'
import { queryKeys, useMoodQuery } from '@/hooks/queries'
import { formatDayTime } from '@/lib/date'
import { errorMessage } from '@/lib/errors'
import { MOOD_LABELS } from '@/lib/trackerTheme'

export function MoodPage() {
  const { data: logs, isLoading } = useMoodQuery()
  const queryClient = useQueryClient()

  const [rating, setRating] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () => mood.create(rating!, notes || null, new Date().toISOString()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mood })
      setRating(null)
      setNotes('')
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => mood.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.mood }),
  })

  return (
    <div className="pb-8">
      <DetailHeader title="Mood" backTo="/track" />

      <div className="px-5 pt-4">
        <div className="text-[12.5px] font-bold text-text mb-2.5">How are you feeling?</div>
        <Card className="p-4 mb-6">
          <div className="flex flex-col gap-3.5">
            <FormError message={error} />
            <div className="flex gap-2">
              {MOOD_LABELS.map((label, i) => {
                const value = i + 1
                const selected = rating === value
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    className={`press flex-1 py-3 rounded-2xl text-center border ${
                      selected ? 'bg-rose-soft border-rose' : 'bg-bg border-transparent'
                    }`}
                  >
                    <div className={`text-[15px] font-extrabold ${selected ? 'text-rose' : 'text-muted'}`}>{value}</div>
                    <div className={`text-[10px] font-semibold mt-1 ${selected ? 'text-rose' : 'text-muted'}`}>{label}</div>
                  </button>
                )
              })}
            </div>
            <textarea
              placeholder="Add a note (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="bg-bg rounded-xl px-3.5 py-2.5 text-[13.5px] text-text placeholder:text-muted focus:outline-none resize-none"
            />
            <Button
              onClick={() => {
                setError(null)
                createMutation.mutate()
              }}
              disabled={createMutation.isPending || rating === null}
              fullWidth
            >
              {createMutation.isPending ? <Spinner /> : 'Save Mood'}
            </Button>
          </div>
        </Card>

        <div className="text-[12.5px] font-bold text-text mb-2.5">History</div>
        <Card className="overflow-hidden">
          {isLoading ? (
            <div className="py-8 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[#EEF1F7] border-t-rose animate-spin" />
            </div>
          ) : (logs ?? []).length === 0 ? (
            <EmptyState icon="smile" title="No mood check-ins yet" subtitle="Log how you're feeling above" />
          ) : (
            (logs ?? []).map((log) => (
              <LogRow
                key={log.id}
                icon="smile"
                iconClass="text-rose"
                bgClass="bg-rose-soft"
                primaryText={MOOD_LABELS[log.mood_rating - 1] + (log.notes ? ` · ${log.notes}` : '')}
                secondaryText={formatDayTime(log.logged_at)}
                onDelete={() => deleteMutation.mutate(log.id)}
                isDeleting={deleteMutation.isPending && deleteMutation.variables === log.id}
              />
            ))
          )}
        </Card>
      </div>
    </div>
  )
}
