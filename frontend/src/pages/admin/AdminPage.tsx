import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { admin, type AdminFoodCreate } from '@/api/admin'
import { getFood } from '@/api/foodCatalog'
import type { AdminFoodListItem, AdminUser } from '@/api/types'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { ConfirmDialog, Dialog } from '@/components/Dialog'
import { EmptyState } from '@/components/EmptyState'
import { prettyFoodName } from '@/lib/food'
import { FormError, FormField, SelectField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { PageHeader } from '@/components/PageHeader'
import { SegmentedControl } from '@/components/SegmentedControl'
import { Skeleton, SkeletonRows } from '@/components/Skeleton'
import { StatTile } from '@/components/StatTile'
import { Toggle } from '@/components/Toggle'
import { useAuth } from '@/context/auth'
import { queryKeys, useAdminFoodsQuery, useAdminStatsQuery, useAdminUsersQuery, useFoodCategoriesQuery } from '@/hooks/queries'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { errorMessage } from '@/lib/errors'

type Tab = 'overview' | 'users' | 'foods' | 'categories'

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('overview')
  return (
    <div>
      <PageHeader title="Admin console" subtitle="Manage people and the shared food catalog" />
      <SegmentedControl<Tab>
        ariaLabel="Admin sections"
        value={tab}
        onChange={setTab}
        className="mb-6"
        options={[
          { value: 'overview', label: 'Overview' },
          { value: 'users', label: 'Users' },
          { value: 'foods', label: 'Foods' },
          { value: 'categories', label: 'Categories' },
        ]}
      />
      <div key={tab} className="animate-page">
        {tab === 'overview' ? <Overview onGo={setTab} /> : tab === 'users' ? <UsersTab /> : tab === 'foods' ? <FoodsTab /> : <CategoriesTab />}
      </div>
    </div>
  )
}

// --------------------------------------------------------------------------- Overview

function Overview({ onGo }: { onGo: (t: Tab) => void }) {
  const { data: s, isLoading } = useAdminStatsQuery()
  if (isLoading || !s) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[84px] rounded-[20px]" />
        ))}
      </div>
    )
  }
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatTile label="Users" value={s.total_users} sub={`${s.active_users} active`} icon="users" textClass="text-primary" bgClass="bg-primary-soft" />
        <StatTile label="Verified" value={`${pct(s.verified_users, s.total_users)}%`} sub={`${s.verified_users} of ${s.total_users}`} icon="checkCircle" textClass="text-success" bgClass="bg-success-soft" />
        <StatTile label="Foods" value={s.total_foods} sub={`${s.active_foods} visible`} icon="fork" textClass="text-balance" bgClass="bg-balance-soft" />
        <StatTile label="Categories" value={s.food_categories} sub={`${s.admins} admin${s.admins === 1 ? '' : 's'}`} icon="tag" textClass="text-warning" bgClass="bg-warning-soft" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <QuickLink icon="users" title="Manage users" text="Roles and account access" onClick={() => onGo('users')} />
        <QuickLink icon="database" title="Curate foods" text="Fix nutrition data, hide duplicates" onClick={() => onGo('foods')} />
        <QuickLink icon="tag" title="Categories" text="Organise the catalog" onClick={() => onGo('categories')} />
      </div>
    </div>
  )
}

function QuickLink({ icon, title, text, onClick }: { icon: 'users' | 'database' | 'tag'; title: string; text: string; onClick: () => void }) {
  return (
    <Card onClick={onClick} className="p-4 flex items-center gap-3.5">
      <span className="w-10 h-10 rounded-xl bg-subtle flex items-center justify-center shrink-0">
        <Icon name={icon} size={18} className="text-text" />
      </span>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-bold text-text">{title}</div>
        <div className="text-[12px] text-muted">{text}</div>
      </div>
      <Icon name="chevronRight" size={16} className="text-muted" />
    </Card>
  )
}

// --------------------------------------------------------------------------- Users

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="flex-1 flex items-center gap-2.5 bg-card border border-border rounded-xl px-3.5 py-2.5 focus-within:border-primary min-w-0">
      <Icon name="search" size={16} className="text-muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="flex-1 bg-transparent text-[13.5px] placeholder:text-muted focus:outline-none min-w-0" />
    </label>
  )
}

function UsersTab() {
  const { user: me } = useAuth()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const debounced = useDebouncedValue(search.trim(), 300)
  const { data, isLoading, isFetching } = useAdminUsersQuery(debounced)
  const [pending, setPending] = useState<{ user: AdminUser; change: { role?: 'user' | 'admin'; is_active?: boolean }; text: string } | null>(null)

  const update = useMutation({
    mutationFn: ({ id, change }: { id: string; change: { role?: 'user' | 'admin'; is_active?: boolean } }) => admin.updateUser(id, change),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin })
      setPending(null)
    },
    meta: { successMessage: 'User updated' },
  })

  return (
    <div>
      <div className="flex gap-2.5 mb-4 items-center">
        <SearchBox value={search} onChange={setSearch} placeholder="Search by email…" />
        {isFetching && !isLoading ? <span className="w-4 h-4 rounded-full border-2 border-track border-t-primary animate-spin" /> : null}
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <SkeletonRows count={5} />
        ) : (data ?? []).length === 0 ? (
          <EmptyState icon="users" tone="muted" title="No users found" compact />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] min-w-[640px]">
              <thead className="bg-subtle text-muted">
                <tr>
                  <th className="text-left font-bold px-4 py-2.5">User</th>
                  <th className="text-left font-bold px-4 py-2.5">Role</th>
                  <th className="text-left font-bold px-4 py-2.5">Status</th>
                  <th className="text-left font-bold px-4 py-2.5">Joined</th>
                  <th className="text-right font-bold px-4 py-2.5">Active</th>
                </tr>
              </thead>
              <tbody>
                {(data ?? []).map((u) => {
                  const isMe = u.id === me?.id
                  return (
                    <tr key={u.id} className="border-t border-border hover:bg-subtle/50">
                      <td className="px-4 py-3">
                        <div className="font-bold text-text">{u.email}</div>
                        {isMe ? <div className="text-[11.5px] text-muted">You</div> : null}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          disabled={isMe}
                          onChange={(e) => {
                            const role = e.target.value as 'user' | 'admin'
                            setPending({ user: u, change: { role }, text: role === 'admin' ? `Give ${u.email} admin access?` : `Remove admin access from ${u.email}?` })
                          }}
                          className="bg-subtle rounded-lg px-2.5 py-1.5 font-semibold text-text border border-transparent focus:border-primary focus:outline-none disabled:opacity-60 cursor-pointer"
                          aria-label={`Role for ${u.email}`}
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 text-[11.5px] font-bold px-2 py-0.5 rounded-full ${u.is_verified ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning'}`}>
                          <Icon name={u.is_verified ? 'checkCircle' : 'mail'} size={11} strokeWidth={2.5} />
                          {u.is_verified ? 'Verified' : 'Unverified'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted font-medium">{new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex">
                          <Toggle
                            checked={u.is_active}
                            disabled={isMe}
                            label={`${u.is_active ? 'Deactivate' : 'Activate'} ${u.email}`}
                            onChange={(next) =>
                              setPending({
                                user: u,
                                change: { is_active: next },
                                text: next ? `Reactivate ${u.email}? They'll be able to sign in again.` : `Deactivate ${u.email}? They won't be able to sign in.`,
                              })
                            }
                          />
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <p className="text-[12px] text-muted mt-3">You can't change your own role or deactivate your own account.</p>

      <ConfirmDialog
        open={!!pending}
        title="Confirm change"
        description={pending?.text}
        confirmLabel="Confirm"
        danger={pending?.change.is_active === false || pending?.change.role === 'user'}
        loading={update.isPending}
        onConfirm={() => pending && update.mutate({ id: pending.user.id, change: pending.change })}
        onClose={() => setPending(null)}
      />
    </div>
  )
}

// --------------------------------------------------------------------------- Foods

function FoodsTab() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const debounced = useDebouncedValue(search.trim(), 300)
  const { data, isLoading } = useAdminFoodsQuery(debounced)
  const [editing, setEditing] = useState<AdminFoodListItem | null>(null)
  const [creating, setCreating] = useState(false)

  const toggleActive = useMutation({
    mutationFn: (f: AdminFoodListItem) => admin.updateFood(f.id, { is_active: !f.is_active }),
    onSuccess: (_d, f) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin })
      queryClient.invalidateQueries({ queryKey: ['foods'] })
      return f
    },
    meta: { successMessage: 'Food visibility updated' },
  })

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
        <SearchBox value={search} onChange={setSearch} placeholder="Search foods…" />
        <Button size="sm" onClick={() => setCreating(true)}>
          <Icon name="plus" size={15} /> New food
        </Button>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <SkeletonRows count={6} />
        ) : (data ?? []).length === 0 ? (
          <EmptyState icon="database" tone="balance" title="No foods found" subtitle="Create one, or import from USDA while logging a meal." compact />
        ) : (
          (data ?? []).map((f) => (
            <div key={f.id} className={`flex items-center gap-3 px-4 py-3 border-b border-border last:border-b-0 hover:bg-subtle/50 ${f.is_active ? '' : 'opacity-60'}`}>
              <div className="flex-1 min-w-0">
                <div className="text-[13.5px] font-bold text-text truncate">{prettyFoodName(f.name)}</div>
                <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11.5px] text-muted font-medium">
                  <span>{f.category?.name ?? 'Uncategorised'}</span>
                  {f.external_source_name ? <span className="px-1.5 py-px rounded bg-primary-soft text-primary font-bold uppercase">{f.external_source_name}</span> : null}
                  {!f.is_active ? <span className="px-1.5 py-px rounded bg-subtle font-bold">Hidden</span> : null}
                </div>
              </div>
              <Toggle checked={f.is_active} onChange={() => toggleActive.mutate(f)} label={`${f.is_active ? 'Hide' : 'Show'} ${f.name}`} disabled={toggleActive.isPending && toggleActive.variables?.id === f.id} />
              <button type="button" onClick={() => setEditing(f)} className="press w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-primary hover:bg-primary-soft cursor-pointer" aria-label={`Edit ${f.name}`}>
                <Icon name="edit" size={15} />
              </button>
            </div>
          ))
        )}
      </Card>
      <p className="text-[12px] text-muted mt-3">Hidden foods disappear from search but stay in existing meal logs.</p>

      {editing ? <EditFoodDialog food={editing} onClose={() => setEditing(null)} /> : null}
      {creating ? <CreateFoodDialog onClose={() => setCreating(false)} /> : null}
    </div>
  )
}

const NUTRIENTS = [
  { key: 'calories_kcal', label: 'Calories (kcal)' },
  { key: 'protein_g', label: 'Protein (g)' },
  { key: 'carbs_g', label: 'Carbs (g)' },
  { key: 'fat_g', label: 'Fat (g)' },
  { key: 'fiber_g', label: 'Fiber (g)' },
  { key: 'sugar_g', label: 'Sugar (g)' },
  { key: 'sodium_mg', label: 'Sodium (mg)' },
] as const
type NutrientKey = (typeof NUTRIENTS)[number]['key']

function EditFoodDialog({ food, onClose }: { food: AdminFoodListItem; onClose: () => void }) {
  const detailQ = useQuery({ queryKey: ['food', food.id], queryFn: () => getFood(food.id) })
  return (
    <Dialog open onClose={onClose} title={`Edit ${prettyFoodName(food.name)}`} description="Nutrition values are per 100 g." size="md">
      {detailQ.isLoading || !detailQ.data ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
          <Skeleton className="h-24" />
        </div>
      ) : (
        <EditFoodForm food={food} facts={detailQ.data.nutrition_facts} onClose={onClose} />
      )}
    </Dialog>
  )
}

function EditFoodForm({
  food,
  facts,
  onClose,
}: {
  food: AdminFoodListItem
  facts: { [K in NutrientKey]?: number | null } | null
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const categoriesQ = useFoodCategoriesQuery()
  const [name, setName] = useState(food.name)
  const [categoryId, setCategoryId] = useState(food.category?.id ?? '')
  const [values, setValues] = useState<Record<NutrientKey, string>>(
    () => Object.fromEntries(NUTRIENTS.map((n) => [n.key, facts?.[n.key] != null ? String(facts[n.key]) : ''])) as Record<NutrientKey, string>,
  )
  const [error, setError] = useState<string | null>(null)

  const save = useMutation({
    mutationFn: () => {
      const updates: Record<string, unknown> = { name: name.trim() }
      if (categoryId) updates.category_id = categoryId
      for (const n of NUTRIENTS) if (values[n.key] !== '') updates[n.key] = Number(values[n.key])
      return admin.updateFood(food.id, updates)
    },
    onSuccess: (detail) => {
      queryClient.setQueryData(['food', food.id], detail)
      queryClient.invalidateQueries({ queryKey: queryKeys.admin })
      queryClient.invalidateQueries({ queryKey: ['foods'] })
      onClose()
    },
    onError: (err) => setError(errorMessage(err)),
    meta: { successMessage: 'Food updated', inlineError: true },
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    save.mutate()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <FormError message={error} />
      <FormField id="food-name" label="Name" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} required />
      <SelectField id="food-cat" label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
        <option value="">Uncategorised</option>
        {(categoriesQ.data ?? []).map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </SelectField>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {NUTRIENTS.map((n) => (
          <FormField
            key={n.key}
            id={`food-${n.key}`}
            label={n.label}
            type="number"
            inputMode="decimal"
            step="any"
            min={0}
            value={values[n.key]}
            onChange={(e) => setValues((v) => ({ ...v, [n.key]: e.target.value }))}
          />
        ))}
      </div>
      <div className="flex justify-end gap-2.5 pt-1">
        <Button variant="secondary" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm" loading={save.isPending} disabled={!name.trim()}>
          Save changes
        </Button>
      </div>
    </form>
  )
}

function CreateFoodDialog({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient()
  const categoriesQ = useFoodCategoriesQuery()
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [values, setValues] = useState<Record<NutrientKey, string>>(
    () => Object.fromEntries(NUTRIENTS.map((n) => [n.key, ''])) as Record<NutrientKey, string>,
  )
  const [servings, setServings] = useState([{ label: '100 g', grams: '100' }])
  const [error, setError] = useState<string | null>(null)

  const create = useMutation({
    mutationFn: () => {
      const num = (k: NutrientKey) => (values[k] === '' ? null : Number(values[k]))
      const input: AdminFoodCreate = {
        name: name.trim(),
        category_id: categoryId || null,
        calories_kcal: num('calories_kcal') ?? 0,
        protein_g: num('protein_g') ?? 0,
        carbs_g: num('carbs_g') ?? 0,
        fat_g: num('fat_g') ?? 0,
        fiber_g: num('fiber_g'),
        sugar_g: num('sugar_g'),
        sodium_mg: num('sodium_mg'),
        serving_sizes: servings.filter((s) => s.label.trim() && Number(s.grams) > 0).map((s) => ({ label: s.label.trim(), grams: Number(s.grams) })),
      }
      return admin.createFood(input)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin })
      queryClient.invalidateQueries({ queryKey: ['foods'] })
      onClose()
    },
    onError: (err) => setError(errorMessage(err)),
    meta: { successMessage: 'Food created', inlineError: true },
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    create.mutate()
  }

  const required: NutrientKey[] = ['calories_kcal', 'protein_g', 'carbs_g', 'fat_g']
  const valid = name.trim() && required.every((k) => values[k] !== '') && servings.some((s) => s.label.trim() && Number(s.grams) > 0)

  return (
    <Dialog
      open
      onClose={onClose}
      title="New food"
      description="Enter nutrition per 100 g. Add at least one serving size."
      size="lg"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="create-food" size="sm" loading={create.isPending} disabled={!valid}>
            Create food
          </Button>
        </>
      }
    >
      <form id="create-food" onSubmit={submit} className="flex flex-col gap-4">
        <FormError message={error} />
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="new-food-name" label="Name" placeholder="e.g. Jollof rice" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} required />
          <SelectField id="new-food-cat" label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Uncategorised</option>
            {(categoriesQ.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </SelectField>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {NUTRIENTS.map((n) => (
            <FormField
              key={n.key}
              id={`new-${n.key}`}
              label={required.includes(n.key) ? `${n.label} *` : n.label}
              type="number"
              inputMode="decimal"
              step="any"
              min={0}
              value={values[n.key]}
              onChange={(e) => setValues((v) => ({ ...v, [n.key]: e.target.value }))}
            />
          ))}
        </div>
        <div>
          <div className="text-[12.5px] font-semibold text-muted mb-2">Serving sizes</div>
          <div className="flex flex-col gap-2">
            {servings.map((s, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  value={s.label}
                  onChange={(e) => setServings((list) => list.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                  placeholder="Label, e.g. 1 cup"
                  aria-label="Serving label"
                  className="flex-1 bg-subtle rounded-xl px-3 py-2.5 text-[13.5px] border border-transparent focus:border-primary focus:outline-none min-w-0"
                />
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={s.grams}
                  onChange={(e) => setServings((list) => list.map((x, j) => (j === i ? { ...x, grams: e.target.value } : x)))}
                  placeholder="grams"
                  aria-label="Serving grams"
                  className="w-24 bg-subtle rounded-xl px-3 py-2.5 text-[13.5px] border border-transparent focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setServings((list) => list.filter((_, j) => j !== i))}
                  disabled={servings.length === 1}
                  className="press w-9 h-9 rounded-lg flex items-center justify-center text-muted hover:text-rose disabled:opacity-30 cursor-pointer"
                  aria-label="Remove serving"
                >
                  <Icon name="x" size={15} />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setServings((l) => [...l, { label: '', grams: '' }])} className="press mt-2 text-[12.5px] font-bold text-primary cursor-pointer">
            + Add serving size
          </button>
        </div>
      </form>
    </Dialog>
  )
}

// --------------------------------------------------------------------------- Categories

function CategoriesTab() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useFoodCategoriesQuery()
  const [name, setName] = useState('')

  const create = useMutation({
    mutationFn: () => admin.createCategory(name.trim()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.foodCategories })
      queryClient.invalidateQueries({ queryKey: queryKeys.adminStats })
      setName('')
    },
    meta: { successMessage: 'Category created' },
  })

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
      <Card className="p-5">
        <div className="text-[14px] font-bold text-text mb-3">Add a category</div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            create.mutate()
          }}
          className="flex gap-2.5 items-end"
        >
          <div className="flex-1">
            <FormField id="cat-name" label="Name" placeholder="e.g. Grains" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
          </div>
          <Button type="submit" loading={create.isPending} disabled={!name.trim()}>
            Add
          </Button>
        </form>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <SkeletonRows count={4} />
        ) : (data ?? []).length === 0 ? (
          <EmptyState icon="tag" tone="warning" title="No categories yet" subtitle="Categories help people browse the food catalog." compact />
        ) : (
          <ul>
            {(data ?? []).map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-b-0">
                <span className="w-8 h-8 rounded-lg bg-warning-soft flex items-center justify-center">
                  <Icon name="tag" size={15} className="text-warning" />
                </span>
                <span className="text-[13.5px] font-bold text-text">{c.name}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
