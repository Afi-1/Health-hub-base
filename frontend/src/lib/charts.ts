import { dateKey } from './date'

/** Total per day for the given day keys (0 when nothing was logged). */
export function sumByDay<T>(logs: T[], dateOf: (item: T) => string, valueOf: (item: T) => number, days: string[]): number[] {
  const totals = new Map(days.map((d) => [d, 0]))
  for (const log of logs) {
    const key = dateKey(dateOf(log))
    if (totals.has(key)) totals.set(key, (totals.get(key) ?? 0) + valueOf(log))
  }
  return days.map((d) => totals.get(d) ?? 0)
}

/** Mean per day, or null for days without entries. */
export function avgByDay<T>(logs: T[], dateOf: (item: T) => string, valueOf: (item: T) => number, days: string[]): (number | null)[] {
  const buckets = new Map(days.map((d) => [d, { sum: 0, count: 0 }]))
  for (const log of logs) {
    const bucket = buckets.get(dateKey(dateOf(log)))
    if (bucket) {
      bucket.sum += valueOf(log)
      bucket.count += 1
    }
  }
  return days.map((d) => {
    const bucket = buckets.get(d)!
    return bucket.count ? bucket.sum / bucket.count : null
  })
}

/** Latest value recorded on each day, or null (no carry-forward: only real readings are plotted). */
export function lastByDay<T>(logs: T[], dateOf: (item: T) => string, valueOf: (item: T) => number, days: string[]): (number | null)[] {
  const perDay = new Map<string, number | null>(days.map((d) => [d, null]))
  const chronological = [...logs].sort((a, b) => (dateOf(a) < dateOf(b) ? -1 : 1))
  for (const log of chronological) {
    const key = dateKey(dateOf(log))
    if (perDay.has(key)) perDay.set(key, valueOf(log))
  }
  return days.map((d) => perDay.get(d) ?? null)
}
