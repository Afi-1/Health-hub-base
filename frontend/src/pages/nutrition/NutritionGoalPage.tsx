import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { nutritionGoals } from '@/api/nutritionGoals'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { DetailHeader } from '@/components/DetailHeader'
import { FormError, FormField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { ProgressBar } from '@/components/ProgressBar'
import { ProgressRing } from '@/components/ProgressRing'
import { Spinner } from '@/components/LoadingScreen'
import { queryKeys, useNutritionProgressQuery } from '@/hooks/queries'
import { errorMessage } from '@/lib/errors'

export function NutritionGoalPage() {
  const { data: progress, isLoading } = useNutritionProgressQuery()
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const goal = progress?.goal
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')

  const updateMutation = useMutation({
    mutationFn: () =>
      nutritionGoals.update({
        calories_kcal: calories ? Number(calories) : undefined,
        protein_g: protein ? Number(protein) : undefined,
        carbs_g: carbs ? Number(carbs) : undefined,
        fat_g: fat ? Number(fat) : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.nutritionGoal })
      queryClient.invalidateQueries({ queryKey: ['nutrition-progress'] })
      setEditing(false)
    },
    onError: (err) => setError(errorMessage(err)),
  })

  function openEdit() {
    setCalories(goal?.calories_kcal ? String(goal.calories_kcal) : '')
    setProtein(goal?.protein_g ? String(goal.protein_g) : '')
    setCarbs(goal?.carbs_g ? String(goal.carbs_g) : '')
    setFat(goal?.fat_g ? String(goal.fat_g) : '')
    setError(null)
    setEditing(true)
  }

  const hasGoal = !!goal?.calories_kcal
  const consumed = progress?.consumed
  const caloriesPercent = hasGoal && consumed ? Math.min(100, Math.round((consumed.calories_kcal / goal!.calories_kcal!) * 100)) : 0

  const macros = hasGoal && consumed
    ? [
        { label: 'Protein', consumedVal: consumed.protein_g, goalVal: goal!.protein_g, color: 'var(--color-success)' },
        { label: 'Carbs', consumedVal: consumed.carbs_g, goalVal: goal!.carbs_g, color: 'var(--color-warning)' },
        { label: 'Fat', consumedVal: consumed.fat_g, goalVal: goal!.fat_g, color: 'var(--color-lavender)' },
      ]
    : []

  return (
    <div className="pb-8">
      <DetailHeader title="Nutrition Goal" backTo="/track" />

      <div className="px-5 pt-4">
        {editing ? (
          <Card className="p-4 mb-6">
            <div className="flex flex-col gap-3.5">
              <FormError message={error} />
              <FormField id="cal" label="Daily calories (kcal)" type="number" min={1} value={calories} onChange={(e) => setCalories(e.target.value)} />
              <FormField id="prot" label="Protein (g)" type="number" min={0} value={protein} onChange={(e) => setProtein(e.target.value)} />
              <FormField id="carb" label="Carbs (g)" type="number" min={0} value={carbs} onChange={(e) => setCarbs(e.target.value)} />
              <FormField id="fat" label="Fat (g)" type="number" min={0} value={fat} onChange={(e) => setFat(e.target.value)} />
              <div className="flex gap-2.5">
                <Button variant="secondary" fullWidth onClick={() => setEditing(false)}>
                  Cancel
                </Button>
                <Button fullWidth disabled={updateMutation.isPending || !calories} onClick={() => updateMutation.mutate()}>
                  {updateMutation.isPending ? <Spinner /> : 'Save Goal'}
                </Button>
              </div>
            </div>
          </Card>
        ) : !isLoading && !hasGoal ? (
          <Card className="p-6 flex flex-col items-center text-center shadow-card-lg mb-6">
            <div className="w-14 h-14 rounded-2xl bg-balance-soft flex items-center justify-center mb-4">
              <Icon name="target" size={24} className="text-balance" />
            </div>
            <div className="text-[15px] font-bold text-text mb-1.5">No goal set yet</div>
            <div className="text-[13px] text-muted mb-5">Set a daily calorie and macro target to track progress</div>
            <Button onClick={openEdit}>Set Nutrition Goal</Button>
          </Card>
        ) : (
          <>
            <Card className="p-6 flex flex-col items-center shadow-card-lg mb-4">
              <ProgressRing percent={caloriesPercent} size={150} strokeWidth={13} color="var(--color-balance)" trackColor="var(--color-balance-soft)">
                <span className="text-[26px] font-extrabold text-text leading-none">
                  {Math.round(consumed?.calories_kcal ?? 0).toLocaleString()}
                </span>
                <span className="text-[11.5px] font-semibold text-muted mt-1.5">of {goal?.calories_kcal?.toLocaleString()} kcal</span>
              </ProgressRing>
              <div className="mt-3.5 text-[13px] font-semibold text-success">
                {Math.max(0, Math.round(progress?.remaining_calories_kcal ?? 0)).toLocaleString()} kcal remaining today
              </div>
              <button type="button" onClick={openEdit} className="text-[12.5px] font-semibold text-primary mt-3">
                Edit Goal
              </button>
            </Card>

            <div className="flex flex-col gap-2.5 mb-6">
              {macros.map((m) => {
                const pct = m.goalVal ? Math.min(100, Math.round((m.consumedVal / m.goalVal) * 100)) : 0
                return (
                  <Card key={m.label} className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[13.5px] font-bold text-text">{m.label}</span>
                      <span className="text-[12.5px] font-semibold text-muted">
                        {Math.round(m.consumedVal)} / {m.goalVal ? Math.round(m.goalVal) : '—'} g
                      </span>
                    </div>
                    <ProgressBar percent={pct} color={m.color} className="h-1.5" />
                  </Card>
                )
              })}
            </div>
          </>
        )}

        <Link to="/nutrition/meals" className="press flex items-center justify-between bg-card rounded-2xl px-4 py-3.5 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-balance-soft flex items-center justify-center">
              <Icon name="bookmark" size={17} className="text-balance" />
            </div>
            <span className="text-[13.5px] font-bold text-text">My Saved Meals</span>
          </div>
          <Icon name="chevronRight" size={17} className="text-muted" />
        </Link>
      </div>
    </div>
  )
}
