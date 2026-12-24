export function isSameLocalDay(isoA: string, isoB: string): boolean {
  const a = new Date(isoA)
  const b = new Date(isoB)
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function isToday(iso: string): boolean {
  return isSameLocalDay(iso, new Date().toISOString())
}

export function dateKey(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function todayKey(): string {
  return dateKey(new Date().toISOString())
}

export function lastNDayKeys(n: number): string[] {
  const keys: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    keys.push(dateKey(d.toISOString()))
  }
  return keys
}

export function dayLabel(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'narrow' })
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export function formatDayTime(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export function isWithinLastNDays(iso: string, n: number): boolean {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - n)
  cutoff.setHours(0, 0, 0, 0)
  return new Date(iso).getTime() >= cutoff.getTime()
}

export function greeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function nowLocalInputValue(): string {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export function localInputToIso(value: string): string {
  return new Date(value).toISOString()
}

export function durationHoursMinutes(startIso: string, endIso: string): { hours: number; minutes: number; totalHours: number } {
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime()
  const totalHours = ms / 3_600_000
  const hours = Math.floor(totalHours)
  const minutes = Math.round((totalHours - hours) * 60)
  return { hours, minutes, totalHours }
}

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

/** "just now", "12 min ago", "yesterday", "3 days ago", then a short date. */
export function relativeTime(iso: string): string {
  const diffMs = new Date(iso).getTime() - Date.now()
  const mins = Math.round(diffMs / 60_000)
  if (Math.abs(mins) < 1) return 'just now'
  if (Math.abs(mins) < 60) return rtf.format(mins, 'minute')
  const hours = Math.round(mins / 60)
  if (Math.abs(hours) < 24 && isToday(iso)) return rtf.format(hours, 'hour')
  const days = Math.round((startOfDay(new Date(iso)) - startOfDay(new Date())) / 86_400_000)
  if (Math.abs(days) < 7) return rtf.format(days, 'day')
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function startOfDay(d: Date): number {
  const c = new Date(d)
  c.setHours(0, 0, 0, 0)
  return c.getTime()
}

/** "Today", "Yesterday", or "Mon, Dec 22" for grouping lists by day. */
export function dayHeading(iso: string): string {
  const days = Math.round((startOfDay(new Date()) - startOfDay(new Date(iso))) / 86_400_000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

/** Group items (already sorted newest first) into [heading, items][] by local day. */
export function groupByDay<T>(items: T[], dateOf: (item: T) => string): [string, T[]][] {
  const groups = new Map<string, { heading: string; items: T[] }>()
  for (const item of items) {
    const key = dateKey(dateOf(item))
    if (!groups.has(key)) groups.set(key, { heading: dayHeading(dateOf(item)), items: [] })
    groups.get(key)!.items.push(item)
  }
  return [...groups.values()].map((g) => [g.heading, g.items])
}

/** ISO string -> value for <input type="datetime-local"> in local time. */
export function isoToLocalInput(iso: string): string {
  const d = new Date(iso)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}
