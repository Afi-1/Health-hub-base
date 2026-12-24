import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { exercise } from '@/api/tracking'
import { Button } from '@/components/Button'
import { EmptyState } from '@/components/EmptyState'
import { FormError, FormField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { LogRow } from '@/components/LogRow'
import { PageHeader } from '@/components/PageHeader'
import { ProgressBar } from '@/components/ProgressBar'
import { ChipGroup, GroupedHistory, TrackerHero, TrackerPageLayout } from '@/components/TrackerPageLayout'
import { queryKeys, useExerciseQuery } from '@/hooks/queries'
import { formatTime, isToday, isWithinLastNDays } from '@/lib/date'
import { errorMessage } from '@/lib/errors'
import { DEFAULT_EXERCISE_GOAL_MINUTES } from '@/lib/trackerTheme'

const INTENSITIES = ['low', 'moderate', 'high'] as const
const SUGGESTIONS = ['Walking', 'Running', 'Cycling', 'Gym', 'Yoga', 'Swimming', 'Football', 'Dancing']

export function ExercisePage() {
  const { data: logs, isLoading } = useExerciseQuery()
  const queryClient = useQueryClient()

  const [activityType, setActivityType] = useState('')
  const [duration, setDuration] = useState('')
  const [intensity, setIntensity] = useState<(typeof INTENSITIES)[number] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () => exercise.create(activityType.trim(), Number(duration), intensity, new Date().toISOString()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.exercise })
      setActivityType('')
      setDuration('')
      setIntensity(null)
    },
    onError: (err) => setError(errorMessage(err)),
    meta: { successMessage: 'Workout logged 💪', inlineError: true },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => exercise.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.exercise }),
    meta: { successMessage: 'Entry removed' },
  })

  const todayMin = (logs ?? []).filter((l) => isToday(l.logged_at)).reduce((sum, l) => sum + l.duration_minutes, 0)
  const weekMin = (logs ?? []).filter((l) => isWithinLastNDays(l.logged_at, 7)).reduce((sum, l) => sum + l.duration_minutes, 0)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    createMutation.mutate()
  }

  return (
    <TrackerPageLayout
      header={<PageHeader title="Exercise" subtitle="Every active minute counts" back="/track" />}
      hero={
        <TrackerHero
          bgClass="bg-success-soft"
          icon={<Icon name="activity" size={26} className="text-success" />}
          value={`${todayMin} min`}
          caption={`Today · goal ${DEFAULT_EXERCISE_GOAL_MINUTES} min`}
        >
          <ProgressBar percent={(todayMin / DEFAULT_EXERCISE_GOAL_MINUTES) * 100} color="var(--color-success)" className="mt-4 h-2" />
          <div className="mt-4 pt-4 border-t border-border flex justify-between text-[12.5px]">
            <span className="text-muted font-semibold">Last 7 days</span>
            <span className="font-bold text-text">{weekMin} / 150 min weekly target</span>
          </div>
        </TrackerHero>
      }
      formTitle="Log a workout"
      form={
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormError message={error} />
          <div>
            <FormField
              id="activity"
              label="Activity"
              placeholder="e.g. Running"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              maxLength={100}
              required
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setActivityType(s)}
                  className={`press px-2.5 py-1 rounded-lg text-[12px] font-semibold cursor-pointer ${
                    activityType === s ? 'bg-success text-white' : 'bg-subtle text-muted hover:text-text'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <FormField
            id="duration"
            label="Duration (minutes)"
            type="number"
            inputMode="numeric"
            min={1}
            max={1440}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
          />
          <ChipGroup
            label="Intensity (optional)"
            options={INTENSITIES}
            value={intensity}
            onChange={setIntensity}
            activeClass="bg-success text-white border-success"
          />
          <Button type="submit" loading={createMutation.isPending} disabled={!activityType.trim() || !duration} fullWidth>
            Save workout
          </Button>
        </form>
      }
      history={
        <GroupedHistory
          items={logs}
          isLoading={isLoading}
          dateOf={(l) => l.logged_at}
          empty={<EmptyState icon="activity" tone="success" title="No workouts yet" subtitle="Log a walk, a run or a gym session to get moving." />}
          renderItem={(log) => (
            <LogRow
              key={log.id}
              icon="activity"
              iconClass="text-success"
              bgClass="bg-success-soft"
              primaryText={`${log.activity_type} · ${log.duration_minutes} min`}
              secondaryText={
                <span className="capitalize">
                  {log.intensity ? `${log.intensity} intensity · ` : ''}
                  {formatTime(log.logged_at)}
                </span>
              }
              onDelete={() => deleteMutation.mutate(log.id)}
              isDeleting={deleteMutation.isPending && deleteMutation.variables === log.id}
            />
          )}
        />
      }
    />
  )
}
