import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { water } from '@/api/tracking'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import { FormField } from '@/components/FormField'
import { LogRow } from '@/components/LogRow'
import { PageHeader } from '@/components/PageHeader'
import { ProgressRing } from '@/components/ProgressRing'
import { GroupedHistory, TrackerPageLayout } from '@/components/TrackerPageLayout'
import { queryKeys, useWaterQuery } from '@/hooks/queries'
import { formatTime, isToday, isWithinLastNDays } from '@/lib/date'
import { toast } from '@/lib/toast'
import { DEFAULT_WATER_GOAL_ML } from '@/lib/trackerTheme'

const QUICK_AMOUNTS = [150, 250, 500, 750]

export function WaterPage() {
  const { data: logs, isLoading } = useWaterQuery()
  const queryClient = useQueryClient()
  const [customAmount, setCustomAmount] = useState('')

  const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.water })

  const todayMl = (logs ?? []).filter((l) => isToday(l.logged_at)).reduce((sum, l) => sum + l.amount_ml, 0)
  const percent = Math.min(100, Math.round((todayMl / DEFAULT_WATER_GOAL_ML) * 100))
  const remaining = Math.max(0, DEFAULT_WATER_GOAL_ML - todayMl)
  const recent = (logs ?? []).filter((l) => isWithinLastNDays(l.logged_at, 7))

  const createMutation = useMutation({
    mutationFn: (amount_ml: number) => water.create(amount_ml, new Date().toISOString()),
    onSuccess: (log) => {
      invalidate()
      setCustomAmount('')
      const crossedGoal = todayMl < DEFAULT_WATER_GOAL_ML && todayMl + log.amount_ml >= DEFAULT_WATER_GOAL_ML
      toast.success(crossedGoal ? 'Daily water goal reached! 🎉' : `+${log.amount_ml} ml logged 💧`)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => water.remove(id),
    onSuccess: invalidate,
    meta: { successMessage: 'Entry removed' },
  })

  function handleCustomAdd(e: FormEvent) {
    e.preventDefault()
    const value = Number(customAmount)
    if (!value || value <= 0) return
    createMutation.mutate(value)
  }

  return (
    <TrackerPageLayout
      header={<PageHeader title="Water" subtitle="Small sips add up. Aim for 2 litres a day." back="/track" />}
      hero={
        <Card className="p-6 shadow-card-lg">
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6">
            <ProgressRing percent={percent} size={168} strokeWidth={14} color="var(--color-primary)" trackColor="var(--color-primary-soft)">
              <span className="text-[32px] font-extrabold text-text leading-none">{todayMl.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-muted mt-1.5">of {DEFAULT_WATER_GOAL_ML.toLocaleString()} ml</span>
            </ProgressRing>
            <div className="flex-1 w-full">
              <div className="text-[14px] font-bold text-text text-center sm:text-left lg:text-center xl:text-left">
                {remaining === 0 ? 'Daily goal reached! 🎉' : `${remaining.toLocaleString()} ml to go`}
              </div>
              <div className="grid grid-cols-2 gap-2.5 mt-4">
                {QUICK_AMOUNTS.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    disabled={createMutation.isPending}
                    onClick={() => createMutation.mutate(amount)}
                    className="press bg-primary-soft hover:bg-primary hover:text-white text-primary rounded-2xl py-3 text-center disabled:opacity-50 cursor-pointer"
                  >
                    <div className="text-[16px] font-extrabold">+{amount}</div>
                    <div className="text-[10.5px] font-semibold opacity-75">ml</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      }
      formTitle="Custom amount"
      form={
        <form onSubmit={handleCustomAdd} className="flex gap-2.5 items-end">
          <div className="flex-1">
            <FormField
              id="amount"
              label="Amount (ml)"
              type="number"
              min={1}
              max={5000}
              inputMode="numeric"
              placeholder="e.g. 330"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
            />
          </div>
          <Button type="submit" loading={createMutation.isPending} disabled={!customAmount}>
            Add
          </Button>
        </form>
      }
      historyTitle="Last 7 days"
      history={
        <GroupedHistory
          items={recent}
          isLoading={isLoading}
          dateOf={(l) => l.logged_at}
          empty={<EmptyState icon="droplet" tone="primary" title="No water logged this week" subtitle="Tap a quick-add amount to log your first glass." />}
          renderItem={(log) => (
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
          )}
        />
      }
    />
  )
}
