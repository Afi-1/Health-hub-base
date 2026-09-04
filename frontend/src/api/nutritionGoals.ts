import { api } from './client'
import type { NutritionGoal, NutritionProgress } from './types'

export interface NutritionGoalInput {
  calories_kcal?: number
  protein_g?: number
  carbs_g?: number
  fat_g?: number
}

export const nutritionGoals = {
  get: () => api.get<NutritionGoal>('/nutrition-goals/me'),
  update: (updates: NutritionGoalInput) => api.patch<NutritionGoal>('/nutrition-goals/me', updates),
  progress: (date?: string) =>
    api.get<NutritionProgress>(`/nutrition-goals/progress${date ? `?date=${date}` : ''}`),
}
