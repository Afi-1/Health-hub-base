import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getFood, importExternalFood, listFoods, searchExternalFoods } from '@/api/foodCatalog'
import type { FoodDetail, ServingSize } from '@/api/types'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { prettyFoodName, scaleNutrition } from '@/lib/food'
import { Button } from './Button'
import { Card } from './Card'
import { EmptyState } from './EmptyState'
import { inputClass } from './FormField'
import { Icon } from './Icon'
import { SegmentedControl } from './SegmentedControl'
import { Skeleton } from './Skeleton'

export interface PickedFood {
  food: FoodDetail
  serving: ServingSize
  quantity: number
  kcal: number
}

interface FoodPickerProps {
  onPick: (picked: PickedFood) => void
  actionLabel?: string
  isAdding?: boolean
  autoFocus?: boolean
}

type Source = 'catalog' | 'usda'

export function FoodPicker({ onPick, actionLabel = 'Add', isAdding, autoFocus }: FoodPickerProps) {
  const queryClient = useQueryClient()
  const [source, setSource] = useState<Source>('catalog')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const debounced = useDebouncedValue(search.trim(), 300)

  const catalogQ = useQuery({
    queryKey: ['foods', 'search', debounced],
    queryFn: () => listFoods(debounced || undefined),
    enabled: source === 'catalog',
    placeholderData: (prev) => prev,
  })

  const usdaQ = useQuery({
    queryKey: ['foods', 'usda', debounced],
    queryFn: () => searchExternalFoods(debounced),
    enabled: source === 'usda' && debounced.length >= 2,
    staleTime: 10 * 60_000,
    retry: 0,
  })

  const importMutation = useMutation({
    mutationFn: (externalId: string) => importExternalFood(externalId),
    onSuccess: (food) => {
      queryClient.setQueryData(['food', food.id], food)
      queryClient.invalidateQueries({ queryKey: ['foods', 'search'] })
      setSelectedId(food.id)
    },
    meta: { successMessage: 'Food added to your catalog' },
  })

  const catalogResults = catalogQ.data ?? []

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <label className="flex-1 flex items-center gap-2.5 bg-card border border-border rounded-2xl px-4 py-3 shadow-card focus-within:border-primary">
          <Icon name="search" size={18} className="text-muted" />
          <input
            autoFocus={autoFocus}
            placeholder={source === 'usda' ? 'Search 300,000+ USDA foods…' : 'Search your food catalog…'}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setSelectedId(null)
            }}
            className="flex-1 bg-transparent text-[14.5px] placeholder:text-muted focus:outline-none min-w-0"
            aria-label="Search foods"
          />
          {search ? (
            <button type="button" onClick={() => setSearch('')} className="press text-muted hover:text-text cursor-pointer" aria-label="Clear search">
              <Icon name="x" size={16} />
            </button>
          ) : null}
        </label>
        <SegmentedControl<Source>
          ariaLabel="Food source"
          value={source}
          onChange={(s) => {
            setSource(s)
            setSelectedId(null)
          }}
          options={[
            { value: 'catalog', label: 'My catalog' },
            { value: 'usda', label: 'USDA database' },
          ]}
          className="self-start sm:self-stretch"
        />
      </div>

      {source === 'catalog' ? (
        catalogQ.isLoading ? (
          <ResultSkeleton />
        ) : catalogResults.length === 0 ? (
          <Card>
            <EmptyState
              icon="search"
              tone="balance"
              title={debounced ? `No "${debounced}" in your catalog` : 'Your catalog is empty'}
              subtitle="Search the USDA database and import foods with full nutrition facts."
              action={
                <Button variant="soft" size="sm" onClick={() => setSource('usda')}>
                  <Icon name="database" size={15} />
                  Search USDA{debounced ? ` for "${debounced}"` : ''}
                </Button>
              }
              compact
            />
          </Card>
        ) : (
          <div className="flex flex-col gap-2">
            {catalogResults.map((food) => (
              <div key={food.id}>
                <ResultRow
                  title={prettyFoodName(food.name)}
                  subtitle={food.category?.name}
                  open={selectedId === food.id}
                  onClick={() => setSelectedId(selectedId === food.id ? null : food.id)}
                />
                {selectedId === food.id ? <ServingPanel foodId={food.id} actionLabel={actionLabel} isAdding={isAdding} onPick={onPick} /> : null}
              </div>
            ))}
            <button type="button" onClick={() => setSource('usda')} className="press text-[12.5px] font-semibold text-primary py-2 cursor-pointer">
              Can't find it? Search the USDA database →
            </button>
          </div>
        )
      ) : debounced.length < 2 ? (
        <Card>
          <EmptyState icon="database" tone="primary" title="Search the USDA database" subtitle="Type at least 2 letters. Imported foods come with calories, macros and micronutrients." compact />
        </Card>
      ) : usdaQ.isLoading ? (
        <ResultSkeleton />
      ) : usdaQ.isError ? (
        <Card>
          <EmptyState
            icon="cloudOff"
            tone="rose"
            title="USDA search is unavailable"
            subtitle="The nutrition provider didn't respond. Check the backend's USDA_API_KEY or try again shortly."
            action={
              <Button variant="secondary" size="sm" onClick={() => usdaQ.refetch()}>
                <Icon name="refresh" size={14} /> Retry
              </Button>
            }
            compact
          />
        </Card>
      ) : (usdaQ.data ?? []).length === 0 ? (
        <Card>
          <EmptyState icon="search" tone="muted" title={`No USDA results for "${debounced}"`} subtitle="Try a simpler term, e.g. 'rice' instead of 'jollof rice'." compact />
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="text-[11.5px] font-semibold text-muted px-1">Results from USDA FoodData Central</div>
          {(usdaQ.data ?? []).map((r) => {
            const importing = importMutation.isPending && importMutation.variables === r.external_id
            const imported = importMutation.isSuccess && importMutation.variables === r.external_id
            return (
              <div key={r.external_id}>
                <Card className="p-3.5 pl-4 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-bold text-text">{prettyFoodName(r.name)}</div>
                    <div className="text-[11.5px] text-muted font-medium">FDC #{r.external_id}</div>
                  </div>
                  <Button
                    size="sm"
                    variant={imported ? 'soft' : 'secondary'}
                    loading={importing}
                    disabled={importMutation.isPending}
                    onClick={() => !imported && importMutation.mutate(r.external_id)}
                  >
                    <Icon name={imported ? 'check' : 'download'} size={14} />
                    {imported ? 'Imported' : 'Import'}
                  </Button>
                </Card>
                {imported && selectedId ? <ServingPanel foodId={selectedId} actionLabel={actionLabel} isAdding={isAdding} onPick={onPick} /> : null}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function ResultRow({ title, subtitle, open, onClick }: { title: string; subtitle?: string; open: boolean; onClick: () => void }) {
  return (
    <Card onClick={onClick} className={`p-3.5 pl-4 flex items-center gap-3 ${open ? 'ring-2 ring-primary/40' : ''}`}>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-bold text-text truncate">{title}</div>
        {subtitle ? <div className="text-[12px] text-muted font-medium mt-0.5">{subtitle}</div> : null}
      </div>
      <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${open ? 'bg-primary text-white' : 'bg-primary-soft text-primary'}`}>
        <Icon name={open ? 'x' : 'plus'} size={16} />
      </span>
    </Card>
  )
}

function ResultSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="bg-card border border-border rounded-[20px] p-4 flex items-center gap-3">
          <div className="flex-1 flex flex-col gap-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-2.5 w-1/4" />
          </div>
          <Skeleton className="w-8 h-8 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

function ServingPanel({ foodId, actionLabel, isAdding, onPick }: { foodId: string; actionLabel: string; isAdding?: boolean; onPick: (p: PickedFood) => void }) {
  const { data: food, isLoading } = useQuery({ queryKey: ['food', foodId], queryFn: () => getFood(foodId) })
  const [chosenServingId, setServingId] = useState('')
  const [quantity, setQuantity] = useState('1')
  // Default to the first serving until the user picks one.
  const servingId = chosenServingId || food?.serving_sizes[0]?.id || ''

  if (isLoading || !food) {
    return (
      <div className="mt-1.5 rounded-[18px] border border-border bg-subtle p-4 flex flex-col gap-2.5">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  const serving = food.serving_sizes.find((s) => s.id === servingId)
  const qty = Number(quantity) > 0 ? Number(quantity) : 0
  const totals = serving ? scaleNutrition(food, serving.grams * qty) : null

  if (food.serving_sizes.length === 0) {
    return <div className="mt-1.5 rounded-[18px] border border-border bg-subtle p-4 text-[12.5px] text-muted">This food has no serving sizes yet, so it can't be logged.</div>
  }

  return (
    <div className="mt-1.5 rounded-[18px] border border-border bg-subtle p-4 flex flex-col gap-3.5 animate-fade-in">
      {food.nutrition_facts ? (
        <div className="text-[11.5px] text-muted font-semibold">
          Per 100 g: {Math.round(food.nutrition_facts.calories_kcal)} kcal · P {food.nutrition_facts.protein_g}g · C {food.nutrition_facts.carbs_g}g · F {food.nutrition_facts.fat_g}g
        </div>
      ) : null}
      <div className="grid grid-cols-[1fr_110px] gap-2.5">
        <label className="flex flex-col gap-1.5 min-w-0">
          <span className="text-[12px] font-semibold text-muted">Serving</span>
          <div className="relative">
            <select value={servingId} onChange={(e) => setServingId(e.target.value)} className={`${inputClass} !bg-card appearance-none pr-9 cursor-pointer`}>
              {food.serving_sizes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} ({Math.round(s.grams)} g)
                </option>
              ))}
            </select>
            <Icon name="chevronDown" size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
          </div>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold text-muted">Quantity</span>
          <input type="number" min={0.25} step={0.25} inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value)} className={`${inputClass} !bg-card`} />
        </label>
      </div>
      {totals ? (
        <div className="grid grid-cols-4 gap-2 text-center">
          <Macro label="kcal" value={totals.kcal} tone="text-balance" />
          <Macro label="protein" value={`${totals.protein}g`} tone="text-success" />
          <Macro label="carbs" value={`${totals.carbs}g`} tone="text-warning" />
          <Macro label="fat" value={`${totals.fat}g`} tone="text-lavender" />
        </div>
      ) : null}
      <Button
        onClick={() => serving && qty > 0 && onPick({ food, serving, quantity: qty, kcal: totals?.kcal ?? 0 })}
        disabled={!serving || qty <= 0}
        loading={isAdding}
        fullWidth
      >
        <Icon name="plus" size={16} />
        {actionLabel}
      </Button>
    </div>
  )
}

function Macro({ label, value, tone }: { label: string; value: string | number; tone: string }) {
  return (
    <div className="bg-card rounded-xl py-2">
      <div className={`text-[14px] font-extrabold ${tone}`}>{value}</div>
      <div className="text-[10.5px] font-semibold text-muted">{label}</div>
    </div>
  )
}
