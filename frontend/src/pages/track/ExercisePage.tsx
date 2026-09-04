import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { exercise } from '@/api/tracking'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { DetailHeader } from '@/components/DetailHeader'
import { EmptyState } from '@/components/EmptyState'
import { FormError, FormField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { LogRow } from '@/components/LogRow'
import { Spinner } from '@/components/LoadingScreen'
import { queryKeys, useExerciseQuery } from '@/hooks/queries'
import { formatDayTime, isToday } from '@/lib/date'
import { errorMessage } from '@/lib/errors'
import { DEFAULT_EXERCISE_GOAL_MINUTES } from '@/lib/trackerTheme'

const INTENSITIES = ['low', 'moderate', 'high'] as const

export function ExercisePage() {
  const { data: logs, isLoading } = useExerciseQuery()
  const queryClient = useQueryClient()

  const [activityType, setActivityType] = useState('')
  const [duration, setDuration] = useState('')
  const [intensity, setIntensity] = useState<(typeof INTENSITIES)[number] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () => exercise.create(activityType, Number(duration), intensity, new Date().toISOString()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.exercise })
      setActivityType('')
      setDuration('')
      setIntensity(null)
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => exercise.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.exercise }),
  })

  const todayMin = (logs ?? []).filter((l) => isToday(l.logged_at)).reduce((sum, l) => sum + l.duration_minutes, 0)

  return (
    <div className="pb-8">
      <DetailHeader title="Exercise" backTo="/track" />

      <div className="px-5 pt-4">
        <Card className="p-5 flex items-center gap-4 shadow-card-lg mb-5">
          <div className="w-14 h-14 rounded-2xl bg-success-soft flex items-center justify-center shrink-0">
            <Icon name="activity" size={26} className="text-success" />
          </div>
          <div>
            <div className="text-[26px] font-extrabold text-text leading-none">{todayMin} min</div>
            <div className="text-[12.5px] text-muted font-semibold mt-1.5">Goal {DEFAULT_EXERCISE_GOAL_MINUTES} min today</div>
          </div>
        </Card>

        <div className="text-[12.5px] font-bold text-text mb-2.5">Log Exercise</div>
        <Card className="p-4 mb-6">
          <div className="flex flex-col gap-3.5">
            <FormError message={error} />
            <FormField
              id="activity"
              label="Activity"
              placeholder="e.g. Running, Cycling"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
            />
            <FormField
              id="duration"
              label="Duration (minutes)"
              type="number"
              min={1}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
            <div>
              <span className="text-[12.5px] font-semibold text-muted">Intensity (optional)</span>
              <div className="flex gap-2 mt-1.5">
                {INTENSITIES.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setIntensity(intensity === level ? null : level)}
                    className={`press flex-1 py-2 rounded-xl text-[12.5px] font-bold capitalize border ${
                      intensity === level ? 'bg-success text-white border-success' : 'bg-bg text-muted border-transparent'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <Button
              onClick={() => {
                setError(null)
                createMutation.mutate()
              }}
              disabled={createMutation.isPending || !activityType || !duration}
              fullWidth
            >
              {createMutation.isPending ? <Spinner /> : 'Save Exercise'}
            </Button>
          </div>
        </Card>

        <div className="text-[12.5px] font-bold text-text mb-2.5">History</div>
        <Card className="overflow-hidden">
          {isLoading ? (
            <div className="py-8 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[#EEF1F7] border-t-success animate-spin" />
            </div>
          ) : (logs ?? []).length === 0 ? (
            <EmptyState icon="activity" title="No exercise logged yet" subtitle="Log your first workout above" />
          ) : (
            (logs ?? []).map((log) => (
              <LogRow
                key={log.id}
                icon="activity"
                iconClass="text-success"
                bgClass="bg-success-soft"
                primaryText={`${log.activity_type} · ${log.duration_minutes} min`}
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
