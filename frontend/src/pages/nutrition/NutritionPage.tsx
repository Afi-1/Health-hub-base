import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { mealLogs } from '@/api/mealLogs'
import { nutritionGoals } from '@/api/nutritionGoals'
import type { MealLog } from '@/api/types'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { ConfirmDialog, Dialog } from '@/components/Dialog'
import { EmptyState } from '@/components/EmptyState'
import { prettyFoodName } from '@/lib/food'
import { FormError, FormField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { PageHeader, Section } from '@/components/PageHeader'
import { ProgressBar } from '@/components/ProgressBar'
import { ProgressRing } from '@/components/ProgressRing'
import { Skeleton, SkeletonRows } from '@/components/Skeleton'
import { queryKeys, useMealLogsQuery, useMealsQuery, useNutritionProgressQuery } from '@/hooks/queries'
import { formatTime, isToday } from '@/lib/date'
import { errorMessage } from '@/lib/errors'

export function NutritionPage() {
  const { data: progress, isLoading } = useNutritionProgressQuery()
  const mealLogsQ = useMealLogsQuery()
  const mealsQ = useMealsQuery()
  const queryClient = useQueryClient()
  const [goalOpen, setGoalOpen] = useState(false)
  const [toDelete, setToDelete] = useState<MealLog | null>(null)

  const deleteMutation = useMutation({
    mutationFn: (id: string) => mealLogs.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mealLogs })
      queryClient.invalidateQueries({ queryKey: queryKeys.nutritionProgressAll })
      setToDelete(null)
    },
    meta: { successMessage: 'Meal removed from today' },
  })

  const goal = progress?.goal
  const consumed = progress?.consumed
  const hasGoal = !!goal?.calories_kcal
  const caloriesPercent = hasGoal && consumed ? Math.min(100, (consumed.calories_kcal / goal!.calories_kcal!) * 100) : 0
  const remaining = progress?.remaining_calories_kcal ?? null
  const todayMeals = (mealLogsQ.data ?? []).filter((l) => isToday(l.logged_at))

  const macros = [
    { label: 'Protein', consumed: consumed?.protein_g ?? 0, goal: goal?.protein_g ?? null, color: 'var(--color-success)', text: 'text-success' },
    { label: 'Carbs', consumed: consumed?.carbs_g ?? 0, goal: goal?.carbs_g ?? null, color: 'var(--color-warning)', text: 'text-warning' },
    { label: 'Fat', consumed: consumed?.fat_g ?? 0, goal: goal?.fat_g ?? null, color: 'var(--color-lavender)', text: 'text-lavender' },
  ]

  return (
    <div>
      <PageHeader
        title="Nutrition"
        subtitle="Today's calories, macros and meals"
        actions={
          <Link to="/nutrition/log">
            <Button size="sm">
              <Icon name="plus" size={16} />
              <span className="hidden sm:inline">Log meal</span>
            </Button>
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3 mb-8">
        {/* Calories */}
        <Card className="p-6 shadow-card-lg lg:col-span-1 flex flex-col items-center text-center">
          {isLoading ? (
            <Skeleton className="w-[164px] h-[164px] rounded-full" />
          ) : hasGoal ? (
            <>
              <ProgressRing percent={caloriesPercent} size={164} strokeWidth={14} color="var(--color-balance)" trackColor="var(--color-balance-soft)">
                <span className="text-[30px] font-extrabold text-text leading-none">{Math.round(consumed?.calories_kcal ?? 0).toLocaleString()}</span>
                <span className="text-[12px] font-semibold text-muted mt-1.5">of {Math.round(goal!.calories_kcal!).toLocaleString()} kcal</span>
              </ProgressRing>
              <div className={`mt-4 text-[13.5px] font-bold ${remaining !== null && remaining < 0 ? 'text-warning' : 'text-success'}`}>
                {remaining === null
                  ? ''
                  : remaining >= 0
                    ? `${Math.round(remaining).toLocaleString()} kcal remaining`
                    : `${Math.round(-remaining).toLocaleString()} kcal over goal`}
              </div>
              <button type="button" onClick={() => setGoalOpen(true)} className="press mt-3 text-[13px] font-bold text-primary inline-flex items-center gap-1.5 cursor-pointer">
                <Icon name="edit" size={14} /> Edit goal
              </button>
            </>
          ) : (
            <EmptyState
              icon="target"
              tone="balance"
              title="Set a daily goal"
              subtitle="Choose a calorie and macro target to see your progress here."
              action={<Button onClick={() => setGoalOpen(true)}>Set nutrition goal</Button>}
              compact
            />
          )}
        </Card>

        {/* Macros */}
        <Card className="p-5 lg:col-span-2">
          <div className="text-[13px] font-bold text-text uppercase tracking-wide mb-4">Macros today</div>
          <div className="grid sm:grid-cols-3 gap-3">
            {macros.map((m) => {
              const pct = m.goal ? (m.consumed / m.goal) * 100 : 0
              return (
                <div key={m.label} className="rounded-2xl bg-subtle p-4">
                  <div className="text-[12.5px] font-bold text-muted">{m.label}</div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className={`text-[24px] font-extrabold ${m.text}`}>{Math.round(m.consumed)}</span>
                    <span className="text-[12.5px] font-semibold text-muted">/ {m.goal ? `${Math.round(m.goal)} g` : '- g'}</span>
                  </div>
                  <ProgressBar percent={pct} color={m.color} className="mt-3 h-2" />
                </div>
              )
            })}
          </div>
          <div className="grid grid-cols-3 gap-3 mt-3 text-center">
            <MiniStat label="Fiber" value={`${Math.round(consumed?.fiber_g ?? 0)} g`} />
            <MiniStat label="Sugar" value={`${Math.round(consumed?.sugar_g ?? 0)} g`} />
            <MiniStat label="Sodium" value={`${Math.round(consumed?.sodium_mg ?? 0)} mg`} />
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Section
          title="Today's meals"
          className="lg:col-span-2"
          action={
            <Link to="/nutrition/log" className="text-[13px] font-bold text-primary hover:underline">
              + Add
            </Link>
          }
        >
          {mealLogsQ.isLoading ? (
            <Card className="overflow-hidden">
              <SkeletonRows count={3} />
            </Card>
          ) : todayMeals.length === 0 ? (
            <Card>
              <EmptyState
                icon="fork"
                tone="balance"
                title="No meals logged today"
                subtitle="Log breakfast, lunch, dinner or a snack to track your intake."
                action={
                  <Link to="/nutrition/log">
                    <Button size="sm">Log a meal</Button>
                  </Link>
                }
              />
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {todayMeals.map((log) => (
                <Card key={log.id} className="p-4 group">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-balance-soft flex items-center justify-center shrink-0">
                      <Icon name="fork" size={18} className="text-balance" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14.5px] font-bold text-text truncate">{log.name}</span>
                        <span className="text-[14px] font-extrabold text-text shrink-0">{Math.round(log.total_nutrition.calories_kcal)} kcal</span>
                      </div>
                      <div className="text-[12px] text-muted font-medium">
                        {formatTime(log.logged_at)} · P {Math.round(log.total_nutrition.protein_g)}g · C {Math.round(log.total_nutrition.carbs_g)}g · F{' '}
                        {Math.round(log.total_nutrition.fat_g)}g
                      </div>
                      {log.items.length ? (
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {log.items.map((item) => (
                            <span key={item.id} className="text-[11.5px] font-semibold text-muted bg-subtle rounded-lg px-2 py-1">
                              {prettyFoodName(item.food.name)} × {item.quantity}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => setToDelete(log)}
                      className="press w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-rose hover:bg-rose-soft shrink-0 lg:opacity-0 lg:group-hover:opacity-100 cursor-pointer"
                      aria-label={`Delete ${log.name}`}
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Section>

        <Section
          title="Saved meals"
          action={
            <Link to="/nutrition/meals" className="text-[13px] font-bold text-primary hover:underline">
              Manage
            </Link>
          }
        >
          <Card className="p-2">
            {mealsQ.isLoading ? (
              <div className="p-2 flex flex-col gap-2">
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
              </div>
            ) : (mealsQ.data ?? []).length === 0 ? (
              <div className="p-4 text-center">
                <div className="text-[13.5px] font-bold text-text">Build reusable meals</div>
                <div className="text-[12.5px] text-muted mt-1 mb-3">Save your usual breakfast once, then log it with one tap.</div>
                <Link to="/nutrition/meals">
                  <Button variant="soft" size="sm">
                    <Icon name="bookmark" size={14} /> Create a meal
                  </Button>
                </Link>
              </div>
            ) : (
              (mealsQ.data ?? []).slice(0, 5).map((meal) => (
                <Link key={meal.id} to={`/nutrition/meals/${meal.id}`} className="press flex items-center gap-3 p-2.5 rounded-xl hover:bg-subtle">
                  <span className="w-9 h-9 rounded-xl bg-balance-soft flex items-center justify-center shrink-0">
                    <Icon name="bookmark" size={16} className="text-balance" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-bold text-text truncate">{meal.name}</div>
                    <div className="text-[11.5px] text-muted">
                      {meal.items.length} items · {Math.round(meal.total_nutrition.calories_kcal)} kcal
                    </div>
                  </div>
                  <Icon name="chevronRight" size={16} className="text-muted" />
                </Link>
              ))
            )}
          </Card>
        </Section>
      </div>

      <GoalDialog
        open={goalOpen}
        onClose={() => setGoalOpen(false)}
        initial={{
          calories: goal?.calories_kcal ?? null,
          protein: goal?.protein_g ?? null,
          carbs: goal?.carbs_g ?? null,
          fat: goal?.fat_g ?? null,
        }}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Remove this meal?"
        description={toDelete ? `${toDelete.name} (${Math.round(toDelete.total_nutrition.calories_kcal)} kcal) will be removed from today's log.` : undefined}
        confirmLabel="Remove"
        danger
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete.id)}
        onClose={() => setToDelete(null)}
      />
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border py-2">
      <div className="text-[11px] font-semibold text-muted">{label}</div>
      <div className="text-[13.5px] font-bold text-text">{value}</div>
    </div>
  )
}

interface GoalValues {
  calories: number | null
  protein: number | null
  carbs: number | null
  fat: number | null
}

function GoalDialog({ open, onClose, initial }: { open: boolean; onClose: () => void; initial: GoalValues }) {
  // Remount the form each time the dialog opens so it starts from the saved goal.
  return open ? <GoalForm onClose={onClose} initial={initial} /> : null
}

function GoalForm({ onClose, initial }: { onClose: () => void; initial: GoalValues }) {
  const queryClient = useQueryClient()
  const str = (n: number | null) => (n ? String(Math.round(n)) : '')
  const [calories, setCalories] = useState(str(initial.calories))
  const [protein, setProtein] = useState(str(initial.protein))
  const [carbs, setCarbs] = useState(str(initial.carbs))
  const [fat, setFat] = useState(str(initial.fat))
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: () =>
      nutritionGoals.update({
        calories_kcal: calories ? Number(calories) : undefined,
        protein_g: protein ? Number(protein) : undefined,
        carbs_g: carbs ? Number(carbs) : undefined,
        fat_g: fat ? Number(fat) : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.nutritionGoal })
      queryClient.invalidateQueries({ queryKey: queryKeys.nutritionProgressAll })
      onClose()
    },
    onError: (err) => setError(errorMessage(err)),
    meta: { successMessage: 'Nutrition goal saved 🎯', inlineError: true },
  })

  // Suggest macros from calories using a common 30/40/30 protein/carb/fat split.
  function suggestMacros() {
    const kcal = Number(calories)
    if (!kcal) return
    setProtein(String(Math.round((kcal * 0.3) / 4)))
    setCarbs(String(Math.round((kcal * 0.4) / 4)))
    setFat(String(Math.round((kcal * 0.3) / 9)))
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    mutation.mutate()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title="Daily nutrition goal"
      description="Targets reset every day at midnight."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" type="submit" form="goal-form" loading={mutation.isPending} disabled={!calories}>
            Save goal
          </Button>
        </>
      }
    >
      <form id="goal-form" onSubmit={submit} className="flex flex-col gap-4">
        <FormError message={error} />
        <FormField id="goal-cal" label="Calories (kcal)" type="number" inputMode="numeric" min={500} max={10000} value={calories} onChange={(e) => setCalories(e.target.value)} required />
        <button type="button" onClick={suggestMacros} disabled={!calories} className="press self-start text-[12.5px] font-bold text-primary inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer">
          <Icon name="sparkle" size={14} /> Suggest macros (30% protein · 40% carbs · 30% fat)
        </button>
        <div className="grid grid-cols-3 gap-3">
          <FormField id="goal-p" label="Protein (g)" type="number" inputMode="numeric" min={0} value={protein} onChange={(e) => setProtein(e.target.value)} />
          <FormField id="goal-c" label="Carbs (g)" type="number" inputMode="numeric" min={0} value={carbs} onChange={(e) => setCarbs(e.target.value)} />
          <FormField id="goal-f" label="Fat (g)" type="number" inputMode="numeric" min={0} value={fat} onChange={(e) => setFat(e.target.value)} />
        </div>
      </form>
    </Dialog>
  )
}
