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
