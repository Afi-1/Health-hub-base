import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { weight } from '@/api/tracking'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { DetailHeader } from '@/components/DetailHeader'
import { EmptyState } from '@/components/EmptyState'
import { FormError, FormField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { LogRow } from '@/components/LogRow'
import { Spinner } from '@/components/LoadingScreen'
import { queryKeys, useWeightQuery } from '@/hooks/queries'
import { formatDayTime } from '@/lib/date'
import { errorMessage } from '@/lib/errors'

export function WeightPage() {
  const { data: logs, isLoading } = useWeightQuery()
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
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => weight.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.weight }),
  })

  const latest = (logs ?? [])[0]
  const prev = (logs ?? [])[1]
  const delta = latest && prev ? latest.weight_kg - prev.weight_kg : null

  return (
    <div className="pb-8">
      <DetailHeader title="Weight" backTo="/track" />

      <div className="px-5 pt-4">
        <Card className="p-5 flex items-center gap-4 shadow-card-lg mb-5">
          <div className="w-14 h-14 rounded-2xl bg-warning-soft flex items-center justify-center shrink-0">
            <Icon name="trend" size={26} className="text-warning" />
          </div>
          <div>
            <div className="text-[26px] font-extrabold text-text leading-none">{latest ? `${latest.weight_kg} kg` : '—'}</div>
            <div className="text-[12.5px] text-muted font-semibold mt-1.5">
              {delta === null ? 'Log a second entry to see your trend' : `${delta >= 0 ? '+' : ''}${delta.toFixed(1)} kg vs previous`}
            </div>
          </div>
        </Card>

        <div className="text-[12.5px] font-bold text-text mb-2.5">Log Weight</div>
        <Card className="p-4 mb-6">
          <div className="flex flex-col gap-3.5">
            <FormError message={error} />
            <FormField
              id="kg"
              label="Weight (kg)"
              type="number"
              step="0.1"
              min={1}
              value={kg}
              onChange={(e) => setKg(e.target.value)}
            />
            <Button
              onClick={() => {
                setError(null)
                createMutation.mutate()
              }}
              disabled={createMutation.isPending || !kg}
              fullWidth
            >
              {createMutation.isPending ? <Spinner /> : 'Save Weight'}
            </Button>
          </div>
        </Card>

        <div className="text-[12.5px] font-bold text-text mb-2.5">History</div>
        <Card className="overflow-hidden">
          {isLoading ? (
            <div className="py-8 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[#EEF1F7] border-t-warning animate-spin" />
            </div>
          ) : (logs ?? []).length === 0 ? (
            <EmptyState icon="trend" title="No weight logged yet" subtitle="Log your first entry above" />
          ) : (
            (logs ?? []).map((log) => (
              <LogRow
                key={log.id}
                icon="trend"
                iconClass="text-warning"
                bgClass="bg-warning-soft"
                primaryText={`${log.weight_kg} kg`}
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
