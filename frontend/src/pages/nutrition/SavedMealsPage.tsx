import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { meals } from '@/api/meals'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { DetailHeader } from '@/components/DetailHeader'
import { EmptyState } from '@/components/EmptyState'
import { Icon } from '@/components/Icon'
import { Spinner } from '@/components/LoadingScreen'
import { queryKeys, useMealsQuery } from '@/hooks/queries'
import { errorMessage } from '@/lib/errors'

export function SavedMealsPage() {
  const { data, isLoading } = useMealsQuery()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () => meals.create(name),
    onSuccess: (meal) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.meals })
      navigate(`/nutrition/meals/${meal.id}`)
    },
    onError: (err) => setError(errorMessage(err)),
  })

  return (
    <div className="pb-8">
      <DetailHeader title="Saved Meals" backTo="/nutrition/goal" />

      <div className="px-5 pt-4">
        {creating ? (
          <Card className="p-4 mb-4">
            <div className="flex flex-col gap-3">
              {error ? <div className="text-[13px] font-medium text-rose">{error}</div> : null}
              <input
                autoFocus
                placeholder="Meal name, e.g. Breakfast Bowl"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-bg rounded-xl px-3.5 py-2.5 text-[13.5px] text-text placeholder:text-muted focus:outline-none"
              />
              <div className="flex gap-2.5">
                <Button variant="secondary" fullWidth onClick={() => setCreating(false)}>
                  Cancel
                </Button>
                <Button fullWidth disabled={!name || createMutation.isPending} onClick={() => createMutation.mutate()}>
                  {createMutation.isPending ? <Spinner /> : 'Create'}
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <button
            type="button"
            onClick={() => {
              setError(null)
              setName('')
              setCreating(true)
            }}
            className="press w-full flex items-center justify-center gap-2 bg-card border border-dashed border-border rounded-2xl py-3.5 mb-4"
          >
            <Icon name="plus" size={16} className="text-primary" />
            <span className="text-[13.5px] font-bold text-primary">New Meal</span>
          </button>
        )}

        <div className="flex flex-col gap-2.5">
          {isLoading ? (
            <div className="py-8 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[#EEF1F7] border-t-balance animate-spin" />
            </div>
          ) : (data ?? []).length === 0 ? (
            <EmptyState icon="bookmark" title="No saved meals yet" subtitle="Create a reusable meal template above" />
          ) : (
            (data ?? []).map((meal) => (
              <Card key={meal.id} onClick={() => navigate(`/nutrition/meals/${meal.id}`)} className="p-4 flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-balance-soft flex items-center justify-center shrink-0">
                  <Icon name="fork" size={19} className="text-balance" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-bold text-text">{meal.name}</div>
                  <div className="text-[12px] text-muted font-medium mt-0.5">
                    {meal.items.length} item{meal.items.length === 1 ? '' : 's'} · {Math.round(meal.total_nutrition.calories_kcal)} kcal
                  </div>
                </div>
                <Icon name="chevronRight" size={17} className="text-muted shrink-0" />
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
