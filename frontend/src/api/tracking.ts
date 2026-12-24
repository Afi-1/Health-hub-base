import { api } from './client'
import type { ExerciseLog, MoodCheckin, SleepLog, SymptomEntry, WaterIntakeLog, WeightLog } from './types'

// ---- Water ----
export const water = {
  list: () => api.get<WaterIntakeLog[]>('/tracking/water'),
  create: (amount_ml: number, logged_at: string) =>
    api.post<WaterIntakeLog>('/tracking/water', { amount_ml, logged_at }),
  remove: (id: string) => api.del(`/tracking/water/${id}`),
}

// ---- Sleep ----
export const sleep = {
  list: () => api.get<SleepLog[]>('/tracking/sleep'),
  create: (sleep_start: string, sleep_end: string, quality_rating: number | null) =>
    api.post<SleepLog>('/tracking/sleep', { sleep_start, sleep_end, quality_rating }),
  remove: (id: string) => api.del(`/tracking/sleep/${id}`),
}

// ---- Exercise ----
export const exercise = {
  list: () => api.get<ExerciseLog[]>('/tracking/exercise'),
  create: (activity_type: string, duration_minutes: number, intensity: string | null, logged_at: string) =>
    api.post<ExerciseLog>('/tracking/exercise', { activity_type, duration_minutes, intensity, logged_at }),
  remove: (id: string) => api.del(`/tracking/exercise/${id}`),
}

// ---- Weight ----
export const weight = {
  list: () => api.get<WeightLog[]>('/tracking/weight'),
  create: (weight_kg: number, logged_at: string) =>
    api.post<WeightLog>('/tracking/weight', { weight_kg, logged_at }),
  remove: (id: string) => api.del(`/tracking/weight/${id}`),
}

// ---- Mood ----
export const mood = {
  list: () => api.get<MoodCheckin[]>('/tracking/mood'),
  create: (mood_rating: number, notes: string | null, logged_at: string) =>
    api.post<MoodCheckin>('/tracking/mood', { mood_rating, notes, logged_at }),
  remove: (id: string) => api.del(`/tracking/mood/${id}`),
}

// ---- Symptom journal ----
export interface SymptomInput {
  title: string
  description: string | null
  severity: number | null
  logged_at: string
}

export const symptoms = {
  list: () => api.get<SymptomEntry[]>('/tracking/symptoms'),
  create: (input: SymptomInput) => api.post<SymptomEntry>('/tracking/symptoms', input),
  update: (id: string, input: Partial<SymptomInput>) => api.patch<SymptomEntry>(`/tracking/symptoms/${id}`, input),
  remove: (id: string) => api.del(`/tracking/symptoms/${id}`),
}
