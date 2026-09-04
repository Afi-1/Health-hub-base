import { Card } from '@/components/Card'
import { useMealLogsQuery, useMoodQuery, useNutritionGoalQuery, useSleepQuery, useWeightQuery } from '@/hooks/queries'
import { avgByDay, lastByDayCarryForward, sumByDay, toPolylinePoints } from '@/lib/charts'
import { dayLabel, durationHoursMinutes, lastNDayKeys } from '@/lib/date'

const DAYS = lastNDayKeys(7)
const CHART_W = 311
const CHART_H = 60

export function InsightsPage() {
  const mealLogsQ = useMealLogsQuery()
  const sleepQ = useSleepQuery()
  const weightQ = useWeightQuery()
  const moodQ = useMoodQuery()
  const goalQ = useNutritionGoalQuery()

  const isLoading = mealLogsQ.isLoading || sleepQ.isLoading || weightQ.isLoading || moodQ.isLoading || goalQ.isLoading

  const calorieValues = sumByDay(mealLogsQ.data ?? [], (l) => l.logged_at, (l) => l.total_nutrition.calories_kcal, DAYS)
  const calGoal = goalQ.data?.calories_kcal ?? null
  const calMax = Math.max(calGoal ?? 0, ...calorieValues, 1) * 1.15
  const calGoalLineTop = calGoal ? Math.round(100 - (calGoal / calMax) * 100) : null
  const calAvg = calorieValues.some((v) => v > 0) ? Math.round(calorieValues.reduce((a, b) => a + b, 0) / 7) : 0

  const sleepValues = sumByDay(sleepQ.data ?? [], (l) => l.sleep_start, (l) => durationHoursMinutes(l.sleep_start, l.sleep_end).totalHours, DAYS)
  const sleepHasData = sleepValues.some((v) => v > 0)
  const sleepPoints = toPolylinePoints(sleepValues.map((v) => (v > 0 ? v : null)), CHART_W, CHART_H, 0, Math.max(9, ...sleepValues))
  const sleepAvg = sleepHasData ? (sleepValues.filter((v) => v > 0).reduce((a, b) => a + b, 0) / sleepValues.filter((v) => v > 0).length).toFixed(1) : '—'

  const weightValues = lastByDayCarryForward(weightQ.data ?? [], (l) => l.logged_at, (l) => l.weight_kg, DAYS)
  const weightPresent = weightValues.filter((v): v is number => v !== null)
  const weightHasData = weightPresent.length > 0
  const weightPoints = toPolylinePoints(weightValues, CHART_W, CHART_H, Math.min(...weightPresent, 0) - 0.5, Math.max(...weightPresent, 1) + 0.5)
  const weightDelta = weightPresent.length >= 2 ? weightPresent[weightPresent.length - 1] - weightPresent[0] : null

  const moodValues = avgByDay(moodQ.data ?? [], (l) => l.logged_at, (l) => l.mood_rating, DAYS)
  const moodHasData = moodValues.some((v) => v !== null)

  return (
    <div className={`px-5 pt-6 pb-8 transition-opacity ${isLoading ? 'opacity-60' : ''}`}>
      <div className="text-[21px] font-bold text-text mb-0.5">Insights</div>
      <div className="text-[13.5px] text-muted mb-6">Your patterns over the last 7 days</div>

      <Card className="p-[18px] mb-3.5">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[13.5px] font-bold text-text">Calories vs. Goal</span>
          <span className="text-[12px] font-semibold text-muted">avg {calAvg.toLocaleString()} kcal</span>
        </div>
        {calorieValues.every((v) => v === 0) ? (
          <div className="text-[12.5px] text-muted py-6 text-center">No meals logged this week yet</div>
        ) : (
          <>
            <div className="relative mt-3.5" style={{ height: 110 }}>
              {calGoalLineTop !== null ? (
                <div className="absolute left-0 right-0 border-t-[1.5px] border-dashed border-muted opacity-45" style={{ top: `${calGoalLineTop}%` }} />
              ) : null}
              <div className="absolute inset-0 flex items-end gap-2">
                {calorieValues.map((v, i) => (
                  <div key={DAYS[i]} className="flex-1 flex flex-col items-center h-full justify-end">
                    <div
                      className="w-full max-w-[22px] rounded-t-[6px] rounded-b-[3px]"
                      style={{
                        height: `${Math.round((v / calMax) * 100)}%`,
                        background: calGoal && v > calGoal ? 'var(--color-warning)' : 'var(--color-success)',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-2 mt-2">
              {DAYS.map((d) => (
                <div key={d} className="flex-1 text-center text-[11px] font-semibold text-muted">
                  {dayLabel(d)}
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      <Card className="p-[18px] mb-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[13.5px] font-bold text-text">Sleep Trend</span>
          <span className="text-[12px] font-semibold text-muted">avg {sleepAvg}h</span>
        </div>
        {sleepHasData ? (
          <svg width={CHART_W} height={CHART_H} viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="block w-full">
            <polyline points={sleepPoints} fill="none" stroke="var(--color-lavender)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <div className="text-[12.5px] text-muted py-6 text-center">No sleep logged this week yet</div>
        )}
      </Card>

      <Card className="p-[18px] mb-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[13.5px] font-bold text-text">Weight Trend</span>
          <span className="text-[12px] font-semibold text-muted">
            {weightDelta === null ? '—' : `${weightDelta >= 0 ? '+' : ''}${weightDelta.toFixed(1)} kg this week`}
          </span>
        </div>
        {weightHasData ? (
          <svg width={CHART_W} height={CHART_H} viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="block w-full">
            <polyline points={weightPoints} fill="none" stroke="var(--color-warning)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <div className="text-[12.5px] text-muted py-6 text-center">No weight logged this week yet</div>
        )}
      </Card>

      <Card className="p-[18px]">
        <div className="text-[13.5px] font-bold text-text mb-3">Mood</div>
        {moodHasData ? (
          <>
            <div className="flex items-end gap-2" style={{ height: 44 }}>
              {moodValues.map((v, i) => (
                <div key={DAYS[i]} className="flex-1 flex flex-col items-center h-full justify-end">
                  {v !== null ? (
                    <div className="w-full max-w-[22px] rounded-[5px] opacity-85" style={{ height: `${(v / 5) * 100}%`, background: 'var(--color-rose)' }} />
                  ) : null}
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              {DAYS.map((d) => (
                <div key={d} className="flex-1 text-center text-[11px] font-semibold text-muted">
                  {dayLabel(d)}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-[12.5px] text-muted py-2 text-center">No mood check-ins this week yet</div>
        )}
      </Card>
    </div>
  )
}
