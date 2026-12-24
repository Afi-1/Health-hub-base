import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { meals } from '@/api/meals'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Dialog } from '@/components/Dialog'
import { EmptyState } from '@/components/EmptyState'
import { prettyFoodName } from '@/lib/food'
import { FormError, FormField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { PageHeader } from '@/components/PageHeader'
import { SkeletonTrackerCard } from '@/components/Skeleton'
import { queryKeys, useMealsQuery } from '@/hooks/queries'
import { errorMessage } from '@/lib/errors'

const NAME_IDEAS = ['Breakfast bowl', 'Post-workout shake', 'Office lunch', 'Sunday jollof']

export function SavedMealsPage() {
  const { data, isLoading } = useMealsQuery()
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)

  return (
    <div>
      <PageHeader
        title="Saved meals"
        subtitle="Reusable meal templates you can log in one tap"
        back="/nutrition"
        actions={
          <Button size="sm" onClick={() => setCreating(true)}>
            <Icon name="plus" size={16} />
            <span className="hidden sm:inline">New meal</span>
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <SkeletonTrackerCard key={i} variant="list" />
          ))}
        </div>
      ) : (data ?? []).length === 0 ? (
        <Card>
          <EmptyState
            icon="bookmark"
            tone="balance"
            title="No saved meals yet"
            subtitle="Save meals you eat often, like your usual breakfast, and log them in one tap."
            action={<Button onClick={() => setCreating(true)}>Create your first meal</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(data ?? []).map((meal) => (
            <Card key={meal.id} onClick={() => navigate(`/nutrition/meals/${meal.id}`)} className="p-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-balance-soft flex items-center justify-center shrink-0">
                  <Icon name="bookmark" size={19} className="text-balance" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[14.5px] font-bold text-text truncate">{meal.name}</div>
                  <div className="text-[12px] text-muted font-medium mt-0.5">
                    {meal.items.length} item{meal.items.length === 1 ? '' : 's'} · {Math.round(meal.total_nutrition.calories_kcal)} kcal
                  </div>
                </div>
                <Icon name="chevronRight" size={17} className="text-muted shrink-0" />
              </div>
              {meal.items.length ? (
                <div className="text-[12px] text-muted mt-3 truncate">{meal.items.map((i) => prettyFoodName(i.food.name)).join(', ')}</div>
              ) : null}
            </Card>
          ))}
        </div>
      )}

      {creating ? <CreateMealDialog onClose={() => setCreating(false)} /> : null}
    </div>
  )
}

function CreateMealDialog({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const createMutation = useMutation({
    mutationFn: () => meals.create(name.trim()),
    onSuccess: (meal) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.meals })
      navigate(`/nutrition/meals/${meal.id}`)
    },
    onError: (err) => setError(errorMessage(err)),
    meta: { successMessage: 'Meal created. Now add some foods', inlineError: true },
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    createMutation.mutate()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title="New saved meal"
      size="sm"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" type="submit" form="create-meal" loading={createMutation.isPending} disabled={!name.trim()}>
            Create
          </Button>
        </>
      }
    >
      <form id="create-meal" onSubmit={submit} className="flex flex-col gap-3">
        <FormError message={error} />
        <FormField id="meal-name" label="Name" placeholder="e.g. Breakfast bowl" value={name} onChange={(e) => setName(e.target.value)} autoFocus maxLength={100} required />
        <div className="flex flex-wrap gap-1.5">
          {NAME_IDEAS.map((idea) => (
            <button key={idea} type="button" onClick={() => setName(idea)} className="press px-2.5 py-1 rounded-lg text-[12px] font-semibold bg-subtle text-muted hover:text-text cursor-pointer">
              {idea}
            </button>
          ))}
        </div>
      </form>
    </Dialog>
  )
}
