import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getFood, listFoods } from '@/api/foodCatalog'
import { meals } from '@/api/meals'
import { mealLogs } from '@/api/mealLogs'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { DetailHeader } from '@/components/DetailHeader'
import { EmptyState } from '@/components/EmptyState'
import { Icon } from '@/components/Icon'
import { Spinner } from '@/components/LoadingScreen'
import { queryKeys, useMealQuery } from '@/hooks/queries'
import { errorMessage } from '@/lib/errors'

export function MealDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: meal, isLoading } = useMealQuery(id!)

  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [expandedFoodId, setExpandedFoodId] = useState<string | null>(null)
  const [selectedServingId, setSelectedServingId] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [error, setError] = useState<string | null>(null)

  const searchQuery = useQuery({
    queryKey: ['foods', 'search', search],
    queryFn: () => listFoods(search || undefined),
    enabled: showSearch,
  })

  const expandedFoodQuery = useQuery({
    queryKey: ['food', expandedFoodId],
    queryFn: () => getFood(expandedFoodId!),
    enabled: !!expandedFoodId,
  })

  const addItemMutation = useMutation({
    mutationFn: () => meals.addItem(id!, expandedFoodQuery.data!.id, selectedServingId, Number(quantity) || 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.meal(id!) })
      queryClient.invalidateQueries({ queryKey: queryKeys.meals })
      setExpandedFoodId(null)
      setShowSearch(false)
      setSearch('')
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const removeItemMutation = useMutation({
    mutationFn: (itemId: string) => meals.removeItem(id!, itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.meal(id!) })
      queryClient.invalidateQueries({ queryKey: queryKeys.meals })
    },
  })

  const deleteMealMutation = useMutation({
    mutationFn: () => meals.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.meals })
      navigate('/nutrition/meals')
    },
  })

  const logMealMutation = useMutation({
    mutationFn: () => mealLogs.createFromMeal(id!, new Date().toISOString()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mealLogs })
      queryClient.invalidateQueries({ queryKey: ['nutrition-progress'] })
      navigate('/track')
    },
  })

  if (isLoading) {
    return (
      <div className="pb-8">
        <DetailHeader title="Meal" backTo="/nutrition/meals" />
        <div className="py-12 flex justify-center">
          <div className="w-6 h-6 rounded-full border-2 border-[#EEF1F7] border-t-balance animate-spin" />
        </div>
      </div>
    )
  }

  if (!meal) return null

  return (
    <div className="pb-8">
      <DetailHeader title={meal.name} backTo="/nutrition/meals" />

      <div className="px-5 pt-4">
        <Card className="p-4 flex items-center justify-between mb-5">
          <div>
            <div className="text-[22px] font-extrabold text-text leading-none">{Math.round(meal.total_nutrition.calories_kcal)}</div>
            <div className="text-[12px] text-muted font-semibold mt-1">total kcal · {meal.items.length} items</div>
          </div>
          <Button onClick={() => logMealMutation.mutate()} disabled={logMealMutation.isPending || meal.items.length === 0}>
            {logMealMutation.isPending ? <Spinner /> : 'Log This Meal'}
          </Button>
        </Card>

        <div className="text-[12.5px] font-bold text-text mb-2.5">Items</div>
        <Card className="overflow-hidden mb-5">
          {meal.items.length === 0 ? (
            <EmptyState icon="fork" title="No items yet" subtitle="Add foods to build this meal" />
          ) : (
            meal.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-3.5 border-b border-border last:border-b-0">
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-semibold text-text">{item.food.name}</div>
                  <div className="text-[12px] text-muted font-medium mt-0.5">
                    {item.quantity} × {item.serving_size.label} · {Math.round(item.nutrition.calories_kcal)} kcal
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItemMutation.mutate(item.id)}
                  className="press w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-rose shrink-0"
                  aria-label="Remove item"
                >
                  <Icon name="trash" size={15} />
                </button>
              </div>
            ))
          )}
        </Card>

        {showSearch ? (
          <>
            <div className="flex items-center gap-2.5 bg-card rounded-2xl px-4 py-3.5 shadow-card mb-3">
              <Icon name="search" size={18} className="text-muted" />
              <input
                autoFocus
                placeholder="Search foods…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 text-[14.5px] text-text placeholder:text-muted focus:outline-none"
              />
              <button type="button" onClick={() => setShowSearch(false)} className="press text-muted">
                <Icon name="x" size={17} />
              </button>
            </div>

            {error ? <div className="text-[13px] font-medium text-rose mb-3">{error}</div> : null}

            <div className="flex flex-col gap-2.5">
              {(searchQuery.data ?? []).map((food) => (
                <div key={food.id}>
                  <Card onClick={() => { setExpandedFoodId(expandedFoodId === food.id ? null : food.id); setSelectedServingId(''); setQuantity('1') }} className="p-4 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-bold text-text">{food.name}</div>
                    </div>
                    <Icon name={expandedFoodId === food.id ? 'x' : 'plus'} size={16} className="text-primary shrink-0" />
                  </Card>
                  {expandedFoodId === food.id ? (
                    <Card className="p-4 mt-1.5 bg-bg border border-border">
                      {expandedFoodQuery.isLoading ? (
                        <div className="py-3 flex justify-center">
                          <Spinner className="border-t-primary border-primary/30" />
                        </div>
                      ) : !expandedFoodQuery.data?.serving_sizes.length ? (
                        <div className="text-[12.5px] text-muted">No serving sizes available for this food yet.</div>
                      ) : (
                        <div className="flex flex-col gap-3">
                          <select
                            value={selectedServingId}
                            onChange={(e) => setSelectedServingId(e.target.value)}
                            className="bg-card border border-border rounded-xl px-3 py-2.5 text-[13.5px] text-text focus:outline-none"
                          >
                            <option value="">Select a serving…</option>
                            {expandedFoodQuery.data.serving_sizes.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.label} ({s.grams}g)
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min={0.1}
                            step="0.1"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            className="bg-card border border-border rounded-xl px-3 py-2.5 text-[13.5px] text-text focus:outline-none"
                          />
                          <Button onClick={() => addItemMutation.mutate()} disabled={!selectedServingId || addItemMutation.isPending} fullWidth>
                            {addItemMutation.isPending ? <Spinner /> : 'Add to Meal'}
                          </Button>
                        </div>
                      )}
                    </Card>
                  ) : null}
                </div>
              ))}
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setShowSearch(true)}
            className="press w-full flex items-center justify-center gap-2 bg-card border border-dashed border-border rounded-2xl py-3.5 mb-5"
          >
            <Icon name="plus" size={16} className="text-primary" />
            <span className="text-[13.5px] font-bold text-primary">Add Food</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => deleteMealMutation.mutate()}
          disabled={deleteMealMutation.isPending}
          className="press w-full text-center text-[13.5px] font-bold text-muted py-3"
        >
          Delete Meal
        </button>
      </div>
    </div>
  )
}
