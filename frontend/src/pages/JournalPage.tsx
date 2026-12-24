import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { symptoms, type SymptomInput } from '@/api/tracking'
import type { SymptomEntry } from '@/api/types'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { ConfirmDialog } from '@/components/Dialog'
import { EmptyState } from '@/components/EmptyState'
import { FormError, FormField, TextAreaField } from '@/components/FormField'
import { Icon } from '@/components/Icon'
import { PageHeader, Section } from '@/components/PageHeader'
import { SegmentedControl } from '@/components/SegmentedControl'
import { SkeletonRows } from '@/components/Skeleton'
import { StatTile } from '@/components/StatTile'
import { queryKeys, useSymptomsQuery } from '@/hooks/queries'
import { formatTime, groupByDay, isWithinLastNDays, isoToLocalInput, localInputToIso, nowLocalInputValue } from '@/lib/date'
import { errorMessage } from '@/lib/errors'
import { toast } from '@/lib/toast'
import { SEVERITY_LABELS } from '@/lib/trackerTheme'

const COMMON_SYMPTOMS = ['Headache', 'Fatigue', 'Nausea', 'Back pain', 'Cough', 'Allergy', 'Stomach ache', 'Dizziness']

// Severity 1-5 mapped onto the palette: calm teal through to rose.
const SEVERITY_STYLES = [
  'bg-teal-soft text-teal',
  'bg-success-soft text-success',
  'bg-warning-soft text-warning',
  'bg-rose-soft text-rose',
  'bg-rose text-white',
]

type Filter = 'all' | 'mild' | 'moderate' | 'severe'

function matchesFilter(e: SymptomEntry, f: Filter) {
  if (f === 'all') return true
  if (e.severity === null) return false
  if (f === 'mild') return e.severity <= 2
  if (f === 'moderate') return e.severity === 3
  return e.severity >= 4
}

export function JournalPage() {
  const { data, isLoading } = useSymptomsQuery()
  const queryClient = useQueryClient()

  const [editing, setEditing] = useState<SymptomEntry | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState<number | null>(null)
  const [loggedAt, setLoggedAt] = useState(nowLocalInputValue)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [toDelete, setToDelete] = useState<SymptomEntry | null>(null)

  const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.symptoms })

  function resetForm() {
    setEditing(null)
    setTitle('')
    setDescription('')
    setSeverity(null)
    setLoggedAt(nowLocalInputValue())
    setError(null)
  }

  function startEdit(entry: SymptomEntry) {
    setEditing(entry)
    setTitle(entry.title)
    setDescription(entry.description ?? '')
    setSeverity(entry.severity)
    setLoggedAt(isoToLocalInput(entry.logged_at))
    setError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const saveMutation = useMutation({
    mutationFn: () => {
      const input: SymptomInput = {
        title: title.trim(),
        description: description.trim() || null,
        severity,
        logged_at: localInputToIso(loggedAt),
      }
      return editing ? symptoms.update(editing.id, input) : symptoms.create(input)
    },
    onSuccess: () => {
      invalidate()
      resetForm()
    },
    onError: (err) => setError(errorMessage(err)),
    meta: { inlineError: true },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => symptoms.remove(id),
    onSuccess: (_d, id) => {
      invalidate()
      if (editing?.id === id) resetForm()
      setToDelete(null)
    },
    meta: { successMessage: 'Journal entry deleted' },
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const wasEditing = !!editing
    saveMutation.mutate(undefined, {
      onSuccess: () => toast.success(wasEditing ? 'Entry updated' : 'Added to your journal'),
    })
  }

  const entries = data ?? []
  const q = search.trim().toLowerCase()
  const visible = entries.filter(
    (e) => matchesFilter(e, filter) && (!q || e.title.toLowerCase().includes(q) || e.description?.toLowerCase().includes(q)),
  )
  const last30 = entries.filter((e) => isWithinLastNDays(e.logged_at, 30))
  const topSymptom = mostCommon(last30.map((e) => e.title))
  const rated = last30.filter((e) => e.severity !== null)
  const avgSeverity = rated.length ? rated.reduce((s, e) => s + (e.severity ?? 0), 0) / rated.length : null

  return (
    <div>
      <PageHeader
        title="Symptom Journal"
        subtitle="Record how you feel physically so patterns are easy to spot and share with a doctor"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 lg:mb-8">
        <StatTile label="Entries (30 days)" value={last30.length} icon="journal" textClass="text-teal" bgClass="bg-teal-soft" />
        <StatTile label="Most frequent" value={topSymptom ?? '-'} sub={topSymptom ? 'last 30 days' : undefined} icon="sparkle" textClass="text-lavender" bgClass="bg-lavender-soft" />
        <StatTile
          label="Average severity"
          value={avgSeverity !== null ? avgSeverity.toFixed(1) : '-'}
          sub={avgSeverity !== null ? SEVERITY_LABELS[Math.round(avgSeverity) - 1] : 'no ratings yet'}
          icon="thermometer"
          textClass="text-rose"
          bgClass="bg-rose-soft"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <Section
          title={editing ? 'Edit entry' : 'New entry'}
          className="lg:sticky lg:top-8"
          action={
            editing ? (
              <button type="button" onClick={resetForm} className="text-[13px] font-bold text-muted hover:text-text cursor-pointer">
                Cancel edit
              </button>
            ) : null
          }
        >
          <Card className={`p-4 sm:p-5 ${editing ? 'ring-2 ring-teal/40' : ''}`}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FormError message={error} />
              <div>
                <FormField
                  id="symptom-title"
                  label="Symptom"
                  placeholder="e.g. Headache"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={200}
                  required
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {COMMON_SYMPTOMS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setTitle(s)}
                      className={`press px-2.5 py-1 rounded-lg text-[12px] font-semibold cursor-pointer ${
                        title === s ? 'bg-teal text-white' : 'bg-subtle text-muted hover:text-text'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[12.5px] font-semibold text-muted">Severity (optional)</span>
                <div className="grid grid-cols-5 gap-1.5 mt-1.5" role="radiogroup" aria-label="Severity">
                  {SEVERITY_LABELS.map((label, i) => {
                    const value = i + 1
                    const active = severity === value
                    return (
                      <button
                        key={label}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSeverity(active ? null : value)}
                        className={`press py-2 rounded-xl text-center border cursor-pointer ${
                          active ? `${SEVERITY_STYLES[i]} border-transparent` : 'bg-subtle text-muted border-transparent hover:text-text'
                        }`}
                      >
                        <div className="text-[15px] font-extrabold">{value}</div>
                        <div className="text-[9.5px] font-bold leading-tight mt-0.5">{label}</div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <FormField id="symptom-when" label="When" type="datetime-local" value={loggedAt} onChange={(e) => setLoggedAt(e.target.value)} required />

              <TextAreaField
                id="symptom-notes"
                label="Notes (optional)"
                placeholder="Triggers, duration, medication taken…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                maxLength={2000}
                hint={`${description.length}/2000`}
              />

              <Button type="submit" loading={saveMutation.isPending} disabled={!title.trim()} fullWidth>
                {editing ? 'Save changes' : 'Add to journal'}
              </Button>
            </form>
          </Card>
        </Section>

        <Section title="Entries">
          <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
            <label className="flex-1 flex items-center gap-2.5 bg-card border border-border rounded-xl px-3.5 py-2.5 focus-within:border-primary">
              <Icon name="search" size={16} className="text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search entries…"
                className="flex-1 bg-transparent text-[13.5px] placeholder:text-muted focus:outline-none"
                aria-label="Search entries"
              />
            </label>
            <SegmentedControl<Filter>
              ariaLabel="Filter by severity"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: 'All' },
                { value: 'mild', label: 'Mild' },
                { value: 'moderate', label: 'Moderate' },
                { value: 'severe', label: 'Severe' },
              ]}
            />
          </div>

          {isLoading ? (
            <Card className="overflow-hidden">
              <SkeletonRows count={4} />
            </Card>
          ) : entries.length === 0 ? (
            <Card>
              <EmptyState icon="journal" tone="teal" title="Your journal is empty" subtitle="Add your first entry: even small notes help you and your doctor see the bigger picture." />
            </Card>
          ) : visible.length === 0 ? (
            <Card>
              <EmptyState icon="search" tone="muted" title="No matching entries" subtitle="Try a different search or filter." compact />
            </Card>
          ) : (
            <div className="flex flex-col gap-5">
              {groupByDay(visible, (e) => e.logged_at).map(([heading, group]) => (
                <div key={heading}>
                  <div className="text-[12px] font-bold text-muted mb-2 px-1">{heading}</div>
                  <div className="flex flex-col gap-2.5">
                    {group.map((entry) => (
                      <JournalEntryCard
                        key={entry.id}
                        entry={entry}
                        active={editing?.id === entry.id}
                        onEdit={() => startEdit(entry)}
                        onDelete={() => setToDelete(entry)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this entry?"
        description={toDelete ? `"${toDelete.title}" will be permanently removed from your journal.` : undefined}
        confirmLabel="Delete"
        danger
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete.id)}
        onClose={() => setToDelete(null)}
      />
    </div>
  )
}

function JournalEntryCard({ entry, active, onEdit, onDelete }: { entry: SymptomEntry; active: boolean; onEdit: () => void; onDelete: () => void }) {
  return (
    <Card className={`p-4 group ${active ? 'ring-2 ring-teal/50' : ''}`}>
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl bg-teal-soft flex items-center justify-center shrink-0">
          <Icon name="thermometer" size={17} className="text-teal" />
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[14.5px] font-bold text-text">{entry.title}</span>
            {entry.severity ? (
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${SEVERITY_STYLES[entry.severity - 1]}`}>
                {SEVERITY_LABELS[entry.severity - 1]}
              </span>
            ) : null}
          </div>
          <div className="text-[12px] text-muted font-medium mt-0.5">{formatTime(entry.logged_at)}</div>
          {entry.description ? <p className="text-[13.5px] text-text/85 mt-2 leading-relaxed whitespace-pre-line break-words">{entry.description}</p> : null}
        </div>
        <div className="flex gap-1 shrink-0 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity">
          <button type="button" onClick={onEdit} className="press w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-primary hover:bg-primary-soft cursor-pointer" aria-label={`Edit ${entry.title}`}>
            <Icon name="edit" size={15} />
          </button>
          <button type="button" onClick={onDelete} className="press w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-rose hover:bg-rose-soft cursor-pointer" aria-label={`Delete ${entry.title}`}>
            <Icon name="trash" size={15} />
          </button>
        </div>
      </div>
    </Card>
  )
}

function mostCommon(values: string[]): string | null {
  const counts = new Map<string, { label: string; n: number }>()
  for (const v of values) {
    const key = v.trim().toLowerCase()
    const c = counts.get(key) ?? { label: v.trim(), n: 0 }
    c.n += 1
    counts.set(key, c)
  }
  let best: { label: string; n: number } | null = null
  for (const c of counts.values()) if (!best || c.n > best.n) best = c
  return best?.label ?? null
}
