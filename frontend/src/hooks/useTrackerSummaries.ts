import { durationHoursMinutes, isToday, isWithinLastNDays } from '@/lib/date'
import { DEFAULT_EXERCISE_GOAL_MINUTES, DEFAULT_SLEEP_GOAL_HOURS, DEFAULT_WATER_GOAL_ML, MOOD_LABELS, TRACKERS, type TrackerTheme } from '@/lib/trackerTheme'
import {
  useExerciseQuery,
  useMoodQuery,
  useNutritionProgressQuery,
  useSleepQuery,
  useWaterQuery,
  useWeightQuery,
} from './queries'

export interface TrackerSummary extends TrackerTheme {
  valueText: string
  percent: number | null
  hasLoggedToday: boolean
}

export function useTrackerSummaries() {
  const waterQ = useWaterQuery()
  const sleepQ = useSleepQuery()
  const exerciseQ = useExerciseQuery()
  const weightQ = useWeightQuery()
  const moodQ = useMoodQuery()
  const progressQ = useNutritionProgressQuery()

  const isLoading =
    waterQ.isLoading || sleepQ.isLoading || exerciseQ.isLoading || weightQ.isLoading || moodQ.isLoading || progressQ.isLoading

  const summaries: TrackerSummary[] = TRACKERS.map((t) => {
    if (t.key === 'water') {
      const todayMl = (waterQ.data ?? []).filter((l) => isToday(l.logged_at)).reduce((sum, l) => sum + l.amount_ml, 0)
      return {
        ...t,
        valueText: `${todayMl.toLocaleString()} / ${DEFAULT_WATER_GOAL_ML.toLocaleString()} ml`,
        percent: Math.min(100, Math.round((todayMl / DEFAULT_WATER_GOAL_ML) * 100)),
        hasLoggedToday: todayMl > 0,
      }
    }

    if (t.key === 'nutrition') {
      const goal = progressQ.data?.goal
      const consumed = progressQ.data?.consumed
      const hasLoggedToday = !!consumed && consumed.calories_kcal > 0
      if (!goal?.calories_kcal || !consumed) {
        return { ...t, valueText: 'Set a calorie goal', percent: null, hasLoggedToday }
      }
      const pct = Math.min(100, Math.round((consumed.calories_kcal / goal.calories_kcal) * 100))
      return {
        ...t,
        valueText: `${Math.round(consumed.calories_kcal).toLocaleString()} / ${Math.round(goal.calories_kcal).toLocaleString()} kcal`,
        percent: pct,
        hasLoggedToday,
      }
    }

    if (t.key === 'sleep') {
      const logs = sleepQ.data ?? []
      const latest = logs[0]
      const hasLoggedToday = logs.some((l) => isToday(l.created_at))
      if (!latest) return { ...t, valueText: 'Not logged yet', percent: null, hasLoggedToday }
      const { hours, minutes, totalHours } = durationHoursMinutes(latest.sleep_start, latest.sleep_end)
      return {
        ...t,
        valueText: `${hours}h ${minutes}m / ${DEFAULT_SLEEP_GOAL_HOURS}h`,
        percent: Math.min(100, Math.round((totalHours / DEFAULT_SLEEP_GOAL_HOURS) * 100)),
        hasLoggedToday,
      }
    }

    if (t.key === 'exercise') {
      const todayMin = (exerciseQ.data ?? []).filter((l) => isToday(l.logged_at)).reduce((sum, l) => sum + l.duration_minutes, 0)
      return {
        ...t,
        valueText: `${todayMin} / ${DEFAULT_EXERCISE_GOAL_MINUTES} min`,
        percent: Math.min(100, Math.round((todayMin / DEFAULT_EXERCISE_GOAL_MINUTES) * 100)),
        hasLoggedToday: todayMin > 0,
      }
    }

    if (t.key === 'weight') {
      const logs = weightQ.data ?? []
      const hasLoggedToday = logs.some((l) => isToday(l.logged_at))
      if (logs.length === 0) return { ...t, valueText: 'Not logged yet', percent: null, hasLoggedToday }
      const latest = logs[0]
      const prev = logs[1]
      const delta = prev ? latest.weight_kg - prev.weight_kg : null
      const deltaText = delta === null ? '' : ` · ${delta >= 0 ? '+' : ''}${delta.toFixed(1)} kg`
      return { ...t, valueText: `${latest.weight_kg} kg${deltaText}`, percent: null, hasLoggedToday }
    }

    // mood
    const logs = moodQ.data ?? []
    const todayEntry = logs.find((l) => isToday(l.logged_at))
    const last7 = logs.filter((l) => isWithinLastNDays(l.logged_at, 7))
    const avg = last7.length ? last7.reduce((sum, l) => sum + l.mood_rating, 0) / last7.length : null
    const label = todayEntry ? MOOD_LABELS[todayEntry.mood_rating - 1] : 'Not logged today'
    const valueText = avg !== null ? `${label} · avg ${avg.toFixed(1)} this week` : label
    return { ...t, valueText, percent: avg !== null ? Math.round((avg / 5) * 100) : null, hasLoggedToday: !!todayEntry }
  })

  return { summaries, isLoading }
}
