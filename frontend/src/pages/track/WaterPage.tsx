import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { water } from '@/api/tracking'
import { Card } from '@/components/Card'
import { DetailHeader } from '@/components/DetailHeader'
import { EmptyState } from '@/components/EmptyState'
import { LogRow } from '@/components/LogRow'
import { ProgressRing } from '@/components/ProgressRing'
import { Spinner } from '@/components/LoadingScreen'
import { useWaterQuery } from '@/hooks/queries'
import { queryKeys } from '@/hooks/queries'
import { formatTime, isToday } from '@/lib/date'
import { DEFAULT_WATER_GOAL_ML } from '@/lib/trackerTheme'

const QUICK_AMOUNTS = [250, 500, 750]

export function WaterPage() {
  const { data: logs, isLoading } = useWaterQuery()
  const queryClient = useQueryClient()
  const [customAmount, setCustomAmount] = useState('')

  const createMutation = useMutation({
    mutationFn: (amount_ml: number) => water.create(amount_ml, new Date().toISOString()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.water }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => water.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.water }),
  })

  const todayLogs = (logs ?? []).filter((l) => isToday(l.logged_at))
  const todayMl = todayLogs.reduce((sum, l) => sum + l.amount_ml, 0)
  const percent = Math.min(100, Math.round((todayMl / DEFAULT_WATER_GOAL_ML) * 100))

  function handleCustomAdd() {
    const value = Number(customAmount)
    if (!value || value <= 0) return
    createMutation.mutate(value)
    setCustomAmount('')
  }

  return (
    <div className="pb-8">
      <DetailHeader title="Water" backTo="/track" />

      <div className="px-5 pt-4">
        <Card className="p-6 flex flex-col items-center shadow-card-lg">
          <ProgressRing percent={percent} size={160} strokeWidth={14} color="var(--color-primary)" trackColor="var(--color-primary-soft)">
            <span className="text-[30px] font-extrabold text-text leading-none">{todayMl.toLocaleString()}</span>
            <span className="text-[12px] font-semibold text-muted mt-1.5">of {DEFAULT_WATER_GOAL_ML.toLocaleString()} ml goal</span>
          </ProgressRing>
        </Card>

        <div className="text-[12.5px] font-bold text-text mt-5 mb-2.5">Quick Add</div>
        <div className="flex gap-2.5 mb-3">
          {QUICK_AMOUNTS.map((amount) => (
            <button
              key={amount}
              type="button"
              disabled={createMutation.isPending}
              onClick={() => createMutation.mutate(amount)}
              className="press flex-1 bg-card border border-border rounded-2xl py-3.5 text-center shadow-[0_1px_2px_rgba(23,43,77,0.04)] disabled:opacity-50"
            >
              <div className="text-[15px] font-bold text-primary">+{amount}</div>
              <div className="text-[10.5px] text-muted font-semibold mt-0.5">ml</div>
            </button>
          ))}
        </div>
        <div className="flex gap-2 mb-6">
          <input
            type="number"
            min={1}
            placeholder="Custom amount (ml)"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="flex-1 bg-card border border-border rounded-2xl px-4 py-3 text-[14px] text-text placeholder:text-muted focus:outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={handleCustomAdd}
            disabled={createMutation.isPending}
            className="press bg-dark text-white rounded-2xl px-5 text-[13.5px] font-bold disabled:opacity-50"
          >
            {createMutation.isPending ? <Spinner /> : 'Add'}
          </button>
        </div>

        <div className="text-[12.5px] font-bold text-text mb-2.5">Today's Log</div>
        <Card className="overflow-hidden">
          {isLoading ? (
            <div className="py-8 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[#EEF1F7] border-t-primary animate-spin" />
            </div>
          ) : todayLogs.length === 0 ? (
            <EmptyState icon="droplet" title="No water logged today" subtitle="Use quick add above to log your first glass" />
          ) : (
            todayLogs.map((log) => (
              <LogRow
                key={log.id}
                icon="droplet"
                iconClass="text-primary"
                bgClass="bg-primary-soft"
                primaryText={`${log.amount_ml.toLocaleString()} ml`}
                secondaryText={formatTime(log.logged_at)}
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
