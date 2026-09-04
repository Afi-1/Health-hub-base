import { dateKey } from './date'

export function sumByDay<T>(logs: T[], dateOf: (item: T) => string, valueOf: (item: T) => number, days: string[]): number[] {
  const totals = new Map(days.map((d) => [d, 0]))
  for (const log of logs) {
    const key = dateKey(dateOf(log))
    if (totals.has(key)) totals.set(key, (totals.get(key) ?? 0) + valueOf(log))
  }
  return days.map((d) => totals.get(d) ?? 0)
}

export function avgByDay<T>(logs: T[], dateOf: (item: T) => string, valueOf: (item: T) => number, days: string[]): (number | null)[] {
  const buckets = new Map(days.map((d) => [d, { sum: 0, count: 0 }]))
  for (const log of logs) {
    const key = dateKey(dateOf(log))
    const bucket = buckets.get(key)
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

export function lastByDayCarryForward<T>(logs: T[], dateOf: (item: T) => string, valueOf: (item: T) => number, days: string[]): (number | null)[] {
  const perDay = new Map(days.map((d) => [d, null as number | null]))
  const chronological = [...logs].sort((a, b) => (dateOf(a) < dateOf(b) ? -1 : 1))
  for (const log of chronological) {
    const key = dateKey(dateOf(log))
    if (perDay.has(key)) perDay.set(key, valueOf(log))
  }
  let last: number | null = null
  return days.map((d) => {
    const v = perDay.get(d)
    if (v !== null && v !== undefined) {
      last = v
      return v
    }
    return last
  })
}

export function toPolylinePoints(values: (number | null)[], w: number, h: number, min: number, max: number, pad = 6): string {
  const n = values.length
  const stepX = (w - pad * 2) / (n - 1)
  const range = max - min || 1
  return values
    .map((v, i) => {
      if (v === null) return null
      const x = pad + i * stepX
      const y = h - pad - ((v - min) / range) * (h - pad * 2)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .filter((p): p is string => p !== null)
    .join(' ')
}
