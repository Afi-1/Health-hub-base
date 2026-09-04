import { api } from './client'
import type { MealLog, MealLogItem } from './types'

export interface MealLogItemInput {
  food_id: string
  serving_size_id: string
  quantity: number
}

export const mealLogs = {
  list: () => api.get<MealLog[]>('/meal-logs'),
  get: (id: string) => api.get<MealLog>(`/meal-logs/${id}`),
  createFromMeal: (meal_id: string, logged_at: string) =>
    api.post<MealLog>('/meal-logs', { meal_id, logged_at }),
  createAdHoc: (name: string, logged_at: string, items: MealLogItemInput[]) =>
    api.post<MealLog>('/meal-logs', { name, logged_at, items }),
  remove: (id: string) => api.del(`/meal-logs/${id}`),
  addItem: (logId: string, food_id: string, serving_size_id: string, quantity: number) =>
    api.post<MealLogItem>(`/meal-logs/${logId}/items`, { food_id, serving_size_id, quantity }),
  removeItem: (logId: string, itemId: string) => api.del(`/meal-logs/${logId}/items/${itemId}`),
}
