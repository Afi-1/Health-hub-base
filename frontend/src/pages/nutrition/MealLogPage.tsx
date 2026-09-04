import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getFood, listFoods } from '@/api/foodCatalog'
import { mealLogs, type MealLogItemInput } from '@/api/mealLogs'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { DetailHeader } from '@/components/DetailHeader'
import { EmptyState } from '@/components/EmptyState'
import { Icon } from '@/components/Icon'
import { Spinner } from '@/components/LoadingScreen'
import { queryKeys } from '@/hooks/queries'
import { errorMessage } from '@/lib/errors'

interface PendingItem extends MealLogItemInput {
  key: string
  foodName: string
  servingLabel: string
  kcal: number
}

export function MealLogPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [expandedFoodId, setExpandedFoodId] = useState<string | null>(null)
  const [selectedServingId, setSelectedServingId] = useState<string>('')
  const [quantity, setQuantity] = useState('1')
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([])
  const [error, setError] = useState<string | null>(null)

  const searchQuery = useQuery({
    queryKey: ['foods', 'search', search],
    queryFn: () => listFoods(search || undefined),
  })

  const expandedFoodQuery = useQuery({
    queryKey: ['food', expandedFoodId],
    queryFn: () => getFood(expandedFoodId!),
    enabled: !!expandedFoodId,
  })

  const saveMutation = useMutation({
    mutationFn: () =>
      mealLogs.createAdHoc(
        'Meal',
        new Date().toISOString(),
        pendingItems.map(({ food_id, serving_size_id, quantity }) => ({ food_id, serving_size_id, quantity })),
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mealLogs })
      queryClient.invalidateQueries({ queryKey: ['nutrition-progress'] })
      navigate('/track')
    },
    onError: (err) => setError(errorMessage(err)),
  })

  function openFood(id: string) {
    setExpandedFoodId(expandedFoodId === id ? null : id)
    setSelectedServingId('')
    setQuantity('1')
  }

  function addPendingItem() {
    const food = expandedFoodQuery.data
    if (!food || !selectedServingId) return
    const serving = food.serving_sizes.find((s) => s.id === selectedServingId)
    if (!serving) return
    const qty = Number(quantity) || 1
    const kcalPer100 = food.nutrition_facts?.calories_kcal ?? 0
    const kcal = Math.round(((kcalPer100 * serving.grams * qty) / 100) * 10) / 10

    setPendingItems((items) => [
      ...items,
      {
        key: `${food.id}-${serving.id}-${Date.now()}`,
        food_id: food.id,
        serving_size_id: serving.id,
        quantity: qty,
        foodName: food.name,
        servingLabel: `${qty} × ${serving.label}`,
        kcal,
      },
    ])
    setExpandedFoodId(null)
  }

  function removePendingItem(key: string) {
    setPendingItems((items) => items.filter((i) => i.key !== key))
  }

  const totalKcal = Math.round(pendingItems.reduce((sum, i) => sum + i.kcal, 0))

  return (
    <div className="pb-32">
      <DetailHeader title="Log a Meal" backTo="/" />

      <div className="px-5 pt-3">
        <div className="flex items-center gap-2.5 bg-card rounded-2xl px-4 py-3.5 shadow-card mb-4">
          <Icon name="search" size={18} className="text-muted" />
          <input
            placeholder="Search foods…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 text-[14.5px] text-text placeholder:text-muted focus:outline-none"
          />
        </div>

        {error ? <div className="text-[13px] font-medium text-rose mb-3">{error}</div> : null}

        <div className="flex flex-col gap-2.5 mb-6">
          {searchQuery.isLoading ? (
            <div className="py-6 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[#EEF1F7] border-t-primary animate-spin" />
            </div>
          ) : (searchQuery.data ?? []).length === 0 ? (
            <EmptyState icon="search" title="No foods found" subtitle="Try a different search term" />
          ) : (
            (searchQuery.data ?? []).map((food) => (
              <div key={food.id}>
                <Card onClick={() => openFood(food.id)} className="p-4 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-bold text-text">{food.name}</div>
                    {food.category ? <div className="text-[12px] text-muted font-medium mt-0.5">{food.category.name}</div> : null}
                  </div>
                  <Icon
                    name={expandedFoodId === food.id ? 'x' : 'plus'}
                    size={16}
                    className="text-primary shrink-0"
                  />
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
                        <label className="flex flex-col gap-1.5">
                          <span className="text-[12px] font-semibold text-muted">Serving size</span>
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
                        </label>
                        <label className="flex flex-col gap-1.5">
                          <span className="text-[12px] font-semibold text-muted">Quantity</span>
                          <input
                            type="number"
                            min={0.1}
                            step="0.1"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            className="bg-card border border-border rounded-xl px-3 py-2.5 text-[13.5px] text-text focus:outline-none"
                          />
                        </label>
                        <Button onClick={addPendingItem} disabled={!selectedServingId} fullWidth>
                          Add to Meal
                        </Button>
                      </div>
                    )}
                  </Card>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>

      {pendingItems.length > 0 ? (
        <div className="fixed bottom-0 left-0 right-0 max-w-[480px] mx-auto px-4 pb-4">
          <div className="bg-dark rounded-[18px] p-4 shadow-float">
            <div className="flex flex-col gap-2 mb-3 max-h-32 overflow-y-auto no-scrollbar">
              {pendingItems.map((item) => (
                <div key={item.key} className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] font-semibold text-white truncate">{item.foodName}</div>
                    <div className="text-[11px] text-white/60">{item.servingLabel} · {item.kcal} kcal</div>
                  </div>
                  <button type="button" onClick={() => removePendingItem(item.key)} className="press text-white/60">
                    <Icon name="x" size={15} />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11.5px] font-semibold text-white/60">{pendingItems.length} items added</div>
                <div className="text-[17px] font-extrabold text-white mt-0.5">{totalKcal} kcal</div>
              </div>
              <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
                {saveMutation.isPending ? <Spinner /> : 'Save Meal'}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
