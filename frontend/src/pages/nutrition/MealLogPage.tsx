import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { mealLogs } from '@/api/mealLogs'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { FoodPicker, type PickedFood } from '@/components/FoodPicker'
import { prettyFoodName } from '@/lib/food'
import { Icon } from '@/components/Icon'
import { PageHeader, Section } from '@/components/PageHeader'
import { SegmentedControl } from '@/components/SegmentedControl'
import { queryKeys, useMealsQuery } from '@/hooks/queries'
import { toast } from '@/lib/toast'

interface PendingItem extends PickedFood {
  key: string
}

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const
type MealType = (typeof MEAL_TYPES)[number]

function mealTypeForNow(): MealType {
  const h = new Date().getHours()
  if (h < 11) return 'Breakfast'
  if (h < 16) return 'Lunch'
  if (h < 21) return 'Dinner'
  return 'Snack'
}

export function MealLogPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const mealsQ = useMealsQuery()

  const [mealType, setMealType] = useState<MealType>(mealTypeForNow)
  const [items, setItems] = useState<PendingItem[]>([])

  const afterLog = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.mealLogs })
    queryClient.invalidateQueries({ queryKey: queryKeys.nutritionProgressAll })
    navigate('/nutrition')
  }

  const saveMutation = useMutation({
    mutationFn: () =>
      mealLogs.createAdHoc(
        mealType,
        new Date().toISOString(),
        items.map((i) => ({ food_id: i.food.id, serving_size_id: i.serving.id, quantity: i.quantity })),
      ),
    onSuccess: afterLog,
    meta: { successMessage: `${mealType} logged 🍽️` },
  })

  const logSavedMutation = useMutation({
    mutationFn: (mealId: string) => mealLogs.createFromMeal(mealId, new Date().toISOString()),
    onSuccess: afterLog,
    meta: { successMessage: 'Saved meal logged 🍽️' },
  })

  function addItem(picked: PickedFood) {
    setItems((prev) => [...prev, { ...picked, key: `${picked.food.id}-${picked.serving.id}-${Date.now()}` }])
    toast.success(`${prettyFoodName(picked.food.name)} added`)
  }

  const totalKcal = Math.round(items.reduce((sum, i) => sum + i.kcal, 0))
  const savedMeals = (mealsQ.data ?? []).filter((m) => m.items.length > 0)

  return (
    <div className="pb-40 lg:pb-0">
      <PageHeader title="Log a meal" subtitle="Search foods, pick a serving, and save" back="/nutrition" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-start">
        <div className="flex flex-col gap-6">
          <Section title="Meal">
            <SegmentedControl<MealType> ariaLabel="Meal type" value={mealType} onChange={setMealType} options={MEAL_TYPES.map((m) => ({ value: m, label: m }))} />
          </Section>

          {savedMeals.length > 0 ? (
            <Section title="Quick log a saved meal">
              <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
                {savedMeals.map((meal) => (
                  <button
                    key={meal.id}
                    type="button"
                    onClick={() => logSavedMutation.mutate(meal.id)}
                    disabled={logSavedMutation.isPending}
                    className="press shrink-0 text-left bg-card border border-border rounded-2xl px-4 py-3 hover:border-balance min-w-[160px] disabled:opacity-50 cursor-pointer"
                  >
                    <div className="text-[13.5px] font-bold text-text truncate">{meal.name}</div>
                    <div className="text-[12px] text-muted">{Math.round(meal.total_nutrition.calories_kcal)} kcal · tap to log</div>
                  </button>
                ))}
              </div>
            </Section>
          ) : null}

          <Section title="Add foods">
            <FoodPicker onPick={addItem} actionLabel="Add to meal" autoFocus />
          </Section>
        </div>

        {/* Desktop: sticky summary column */}
        <div className="hidden lg:block lg:sticky lg:top-8">
          <Section title={`Your ${mealType.toLowerCase()}`}>
            <Card className="p-5">
              <MealTray items={items} onRemove={(key) => setItems((p) => p.filter((i) => i.key !== key))} />
              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                <div>
                  <div className="text-[12px] font-semibold text-muted">Total</div>
                  <div className="text-[22px] font-extrabold text-text">{totalKcal} kcal</div>
                </div>
                <Button onClick={() => saveMutation.mutate()} loading={saveMutation.isPending} disabled={items.length === 0}>
                  Save {mealType.toLowerCase()}
                </Button>
              </div>
            </Card>
          </Section>
        </div>
      </div>

      {/* Mobile: floating tray above the tab bar */}
      {items.length > 0 ? (
        <div className="lg:hidden fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+72px)] z-30 px-4 animate-toast-in">
          <div className="mx-auto max-w-[560px] bg-dark text-white rounded-[22px] p-4 shadow-float">
            <div className="flex flex-col gap-2 mb-3 max-h-28 overflow-y-auto no-scrollbar">
              {items.map((item) => (
                <div key={item.key} className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] font-semibold truncate">{prettyFoodName(item.food.name)}</div>
                    <div className="text-[11px] text-white/60">
                      {item.quantity} × {item.serving.label} · {item.kcal} kcal
                    </div>
                  </div>
                  <button type="button" onClick={() => setItems((p) => p.filter((i) => i.key !== item.key))} className="press text-white/60 p-1" aria-label="Remove">
                    <Icon name="x" size={15} />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11.5px] font-semibold text-white/60">
                  {items.length} item{items.length === 1 ? '' : 's'} · {mealType}
                </div>
                <div className="text-[18px] font-extrabold">{totalKcal} kcal</div>
              </div>
              <Button onClick={() => saveMutation.mutate()} loading={saveMutation.isPending}>
                Save meal
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function MealTray({ items, onRemove }: { items: PendingItem[]; onRemove: (key: string) => void }) {
  if (items.length === 0) {
    return (
      <div className="text-center py-6">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-balance-soft flex items-center justify-center mb-3">
          <Icon name="fork" size={20} className="text-balance" />
        </div>
        <div className="text-[13.5px] font-bold text-text">Nothing added yet</div>
        <div className="text-[12.5px] text-muted mt-1">Pick foods on the left to build this meal.</div>
      </div>
    )
  }
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => (
        <li key={item.key} className="flex items-center gap-3 animate-fade-in">
          <div className="flex-1 min-w-0">
            <div className="text-[13.5px] font-bold text-text truncate">{prettyFoodName(item.food.name)}</div>
            <div className="text-[12px] text-muted">
              {item.quantity} × {item.serving.label}
            </div>
          </div>
          <span className="text-[13px] font-bold text-text">{item.kcal} kcal</span>
          <button type="button" onClick={() => onRemove(item.key)} className="press w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-rose hover:bg-rose-soft cursor-pointer" aria-label="Remove">
            <Icon name="x" size={14} />
          </button>
        </li>
      ))}
    </ul>
  )
}
