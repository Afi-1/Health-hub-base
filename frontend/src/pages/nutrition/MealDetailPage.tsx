import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { meals } from '@/api/meals'
import { mealLogs } from '@/api/mealLogs'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { ConfirmDialog } from '@/components/Dialog'
import { EmptyState } from '@/components/EmptyState'
import { FoodPicker, type PickedFood } from '@/components/FoodPicker'
import { prettyFoodName } from '@/lib/food'
import { Icon } from '@/components/Icon'
import { PageHeader, Section } from '@/components/PageHeader'
import { Skeleton, SkeletonRows } from '@/components/Skeleton'
import { queryKeys, useMealQuery } from '@/hooks/queries'

export function MealDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: meal, isLoading, isError } = useMealQuery(id)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.meal(id) })
    queryClient.invalidateQueries({ queryKey: queryKeys.meals })
  }

  const addItemMutation = useMutation({
    mutationFn: (p: PickedFood) => meals.addItem(id, p.food.id, p.serving.id, p.quantity),
    onSuccess: refresh,
    meta: { successMessage: 'Added to meal' },
  })

  const removeItemMutation = useMutation({
    mutationFn: (itemId: string) => meals.removeItem(id, itemId),
    onSuccess: refresh,
    meta: { successMessage: 'Item removed' },
  })

  const deleteMealMutation = useMutation({
    mutationFn: () => meals.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.meals })
      navigate('/nutrition/meals')
    },
    meta: { successMessage: 'Meal deleted' },
  })

  const logMealMutation = useMutation({
    mutationFn: () => mealLogs.createFromMeal(id, new Date().toISOString()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mealLogs })
      queryClient.invalidateQueries({ queryKey: queryKeys.nutritionProgressAll })
      navigate('/nutrition')
    },
    meta: { successMessage: 'Meal logged for today 🍽️' },
  })

  if (isError) {
    return (
      <div>
        <PageHeader title="Meal not found" back="/nutrition/meals" />
        <Card>
          <EmptyState
            icon="bookmark"
            tone="muted"
            title="This meal doesn't exist"
            subtitle="It may have been deleted."
            action={
              <Link to="/nutrition/meals">
                <Button size="sm">Back to saved meals</Button>
              </Link>
            }
          />
        </Card>
      </div>
    )
  }

  const t = meal?.total_nutrition

  return (
    <div>
      <PageHeader
        title={meal?.name ?? 'Meal'}
        subtitle="Saved meal template"
        back="/nutrition/meals"
        actions={
          <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)} aria-label="Delete meal">
            <Icon name="trash" size={16} />
            <span className="hidden sm:inline">Delete</span>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div className="flex flex-col gap-6 lg:sticky lg:top-8">
          <Card className="p-5 shadow-card-lg">
            {isLoading || !t ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <div className="text-[32px] font-extrabold text-text leading-none">{Math.round(t.calories_kcal)}</div>
                    <div className="text-[12.5px] text-muted font-semibold mt-1.5">kcal · {meal!.items.length} items</div>
                  </div>
                  <Button onClick={() => logMealMutation.mutate()} loading={logMealMutation.isPending} disabled={meal!.items.length === 0}>
                    <Icon name="check" size={16} /> Log this meal
                  </Button>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-5 text-center">
                  <MacroPill label="Protein" value={t.protein_g} tone="text-success" />
                  <MacroPill label="Carbs" value={t.carbs_g} tone="text-warning" />
                  <MacroPill label="Fat" value={t.fat_g} tone="text-lavender" />
                </div>
              </>
            )}
          </Card>

          <Section title="Items">
            <Card className="overflow-hidden">
              {isLoading ? (
                <SkeletonRows count={3} />
              ) : meal!.items.length === 0 ? (
                <EmptyState icon="fork" tone="balance" title="No items yet" subtitle="Search for foods to build this meal." compact />
              ) : (
                meal!.items.map((item) => (
                  <div key={item.id} className="group flex items-center gap-3 px-4 py-3.5 border-b border-border last:border-b-0 hover:bg-subtle/60">
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-semibold text-text truncate">{prettyFoodName(item.food.name)}</div>
                      <div className="text-[12px] text-muted font-medium mt-0.5">
                        {item.quantity} × {item.serving_size.label}
                      </div>
                    </div>
                    <span className="text-[13px] font-bold text-text">{Math.round(item.nutrition.calories_kcal)} kcal</span>
                    <button
                      type="button"
                      onClick={() => removeItemMutation.mutate(item.id)}
                      disabled={removeItemMutation.isPending && removeItemMutation.variables === item.id}
                      className="press w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-rose hover:bg-rose-soft shrink-0 lg:opacity-0 lg:group-hover:opacity-100 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                ))
              )}
            </Card>
          </Section>
        </div>

        <Section title="Add foods">
          <FoodPicker onPick={(p) => addItemMutation.mutate(p)} actionLabel="Add to meal" isAdding={addItemMutation.isPending} />
        </Section>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this saved meal?"
        description="Meals you've already logged stay in your history."
        confirmLabel="Delete meal"
        danger
        loading={deleteMealMutation.isPending}
        onConfirm={() => deleteMealMutation.mutate()}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  )
}

function MacroPill({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-xl bg-subtle py-2.5">
      <div className={`text-[16px] font-extrabold ${tone}`}>{Math.round(value)}g</div>
      <div className="text-[11px] font-semibold text-muted">{label}</div>
    </div>
  )
}
