import { api } from './client'
import type { FoodCategory, FoodDetail, FoodListItem } from './types'

export function listFoods(search?: string, categoryId?: string) {
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (categoryId) params.set('category_id', categoryId)
  const qs = params.toString()
  return api.get<FoodListItem[]>(`/foods${qs ? `?${qs}` : ''}`)
}

export function getFood(id: string) {
  return api.get<FoodDetail>(`/foods/${id}`)
}

export function listFoodCategories() {
  return api.get<FoodCategory[]>('/food-categories')
}
