import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { weight } from '@/api/tracking'
import { Button } from '@/components/Button'
import { EmptyState } from '@/components/EmptyState'
import { FormError, FormField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { LogRow } from '@/components/LogRow'
import { PageHeader } from '@/components/PageHeader'
import { GroupedHistory, TrackerHero, TrackerPageLayout } from '@/components/TrackerPageLayout'
import { queryKeys, useProfileQuery, useWeightQuery } from '@/hooks/queries'
import { formatTime, isWithinLastNDays } from '@/lib/date'
import { errorMessage } from '@/lib/errors'

function bmiCategory(bmi: number) {
  if (bmi < 18.5) return 'Underweight'
  if (bmi < 25) return 'Healthy range'
  if (bmi < 30) return 'Overweight'
  return 'Obese range'
}

export function WeightPage() {
  const { data: logs, isLoading } = useWeightQuery()
  const { data: profile } = useProfileQuery()
  const queryClient = useQueryClient()

  const [kg, setKg] = useState('')
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () => weight.create(Number(kg), new Date().toISOString()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.weight })
      setKg('')
    },
    onError: (err) => setError(errorMessage(err)),
    meta: { successMessage: 'Weight logged', inlineError: true },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => weight.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.weight }),
    meta: { successMessage: 'Entry removed' },
  })

  const list = logs ?? []
  const latest = list[0]
  const prev = list[1]
  const delta = latest && prev ? latest.weight_kg - prev.weight_kg : null
  const month = list.filter((l) => isWithinLastNDays(l.logged_at, 30)).map((l) => l.weight_kg)
  const heightM = profile?.height_cm ? profile.height_cm / 100 : null
  const bmi = latest && heightM ? latest.weight_kg / (heightM * heightM) : null

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    createMutation.mutate()
  }

  return (
    <TrackerPageLayout
      header={<PageHeader title="Weight" subtitle="Weigh in at the same time of day for the clearest trend" back="/track" />}
      hero={
        <TrackerHero
          bgClass="bg-warning-soft"
          icon={<Icon name="trend" size={26} className="text-warning" />}
          value={latest ? `${latest.weight_kg} kg` : '-'}
          caption={delta === null ? 'Log a second entry to see your trend' : `${delta >= 0 ? '+' : ''}${delta.toFixed(1)} kg since last weigh-in`}
        >
          {latest ? (
            <div className="mt-4 pt-4 border-t border-border grid grid-cols-3 gap-2 text-center">
              <Stat label="30-day low" value={month.length ? `${Math.min(...month)} kg` : '-'} />
              <Stat label="30-day high" value={month.length ? `${Math.max(...month)} kg` : '-'} />
              <Stat label="BMI" value={bmi ? bmi.toFixed(1) : '-'} hint={bmi ? bmiCategory(bmi) : 'Add height in profile'} />
            </div>
          ) : null}
        </TrackerHero>
      }
      formTitle="Log weight"
      form={
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormError message={error} />
          <FormField
            id="kg"
            label="Weight (kg)"
            type="number"
            inputMode="decimal"
            step="0.1"
            min={1}
            max={500}
            value={kg}
            onChange={(e) => setKg(e.target.value)}
            required
          />
          <Button type="submit" loading={createMutation.isPending} disabled={!kg} fullWidth>
            Save weight
          </Button>
        </form>
      }
      history={
        <GroupedHistory
          items={logs}
          isLoading={isLoading}
          dateOf={(l) => l.logged_at}
          empty={<EmptyState icon="trend" tone="warning" title="No weigh-ins yet" subtitle="Log your weight to start building a trend line." />}
          renderItem={(log) => (
            <LogRow
              key={log.id}
              icon="trend"
              iconClass="text-warning"
              bgClass="bg-warning-soft"
              primaryText={`${log.weight_kg} kg`}
              secondaryText={formatTime(log.logged_at)}
              onDelete={() => deleteMutation.mutate(log.id)}
              isDeleting={deleteMutation.isPending && deleteMutation.variables === log.id}
            />
          )}
        />
      }
    />
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-semibold text-muted">{label}</div>
      <div className="text-[15px] font-extrabold text-text">{value}</div>
      {hint ? <div className="text-[10.5px] text-muted truncate">{hint}</div> : null}
    </div>
  )
}
