import { api } from './client'
import type { ExternalFoodSearchResult, FoodCategory, FoodDetail, FoodListItem } from './types'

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

/** Search the USDA FoodData Central catalog (proxied by our backend). */
export function searchExternalFoods(q: string, limit = 15) {
  return api.get<ExternalFoodSearchResult[]>(`/foods/external-search?${new URLSearchParams({ q, limit: String(limit) })}`)
}

/** Copy a USDA food into our catalog (idempotent: re-importing returns the existing food). */
export function importExternalFood(externalId: string) {
  return api.post<FoodDetail>(`/foods/external-import/${encodeURIComponent(externalId)}`)
}
