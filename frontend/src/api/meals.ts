import { api } from './client'
import type { Meal, MealItem, SavedFood } from './types'

export const savedFoods = {
  list: () => api.get<SavedFood[]>('/saved-foods'),
  create: (food_id: string) => api.post<SavedFood>('/saved-foods', { food_id }),
  remove: (id: string) => api.del(`/saved-foods/${id}`),
}

export const meals = {
  list: () => api.get<Meal[]>('/meals'),
  get: (id: string) => api.get<Meal>(`/meals/${id}`),
  create: (name: string) => api.post<Meal>('/meals', { name }),
  remove: (id: string) => api.del(`/meals/${id}`),
  addItem: (mealId: string, food_id: string, serving_size_id: string, quantity: number) =>
    api.post<MealItem>(`/meals/${mealId}/items`, { food_id, serving_size_id, quantity }),
  updateItem: (mealId: string, itemId: string, updates: { serving_size_id?: string; quantity?: number }) =>
    api.patch<MealItem>(`/meals/${mealId}/items/${itemId}`, updates),
  removeItem: (mealId: string, itemId: string) => api.del(`/meals/${mealId}/items/${itemId}`),
}
