import { api } from './client'
import type { AdminFoodListItem, AdminStats, AdminUser, FoodCategory, FoodDetail } from './types'

export interface AdminFoodUpdate {
  name?: string
  category_id?: string
  is_active?: boolean
  calories_kcal?: number
  protein_g?: number
  carbs_g?: number
  fat_g?: number
  fiber_g?: number
  sugar_g?: number
  sodium_mg?: number
}

export interface AdminFoodCreate {
  name: string
  category_id?: string | null
  calories_kcal: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g?: number | null
  sugar_g?: number | null
  sodium_mg?: number | null
  serving_sizes: { label: string; grams: number }[]
}

function qs(params: Record<string, string | undefined>) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => v && p.set(k, v))
  const s = p.toString()
  return s ? `?${s}` : ''
}

export const admin = {
  stats: () => api.get<AdminStats>('/admin/stats'),
  users: (search?: string) => api.get<AdminUser[]>(`/admin/users${qs({ search, limit: '200' })}`),
  updateUser: (id: string, updates: { role?: 'user' | 'admin'; is_active?: boolean }) =>
    api.patch<AdminUser>(`/admin/users/${id}`, updates),
  foods: (search?: string) => api.get<AdminFoodListItem[]>(`/admin/foods${qs({ search, limit: '200' })}`),
  updateFood: (id: string, updates: AdminFoodUpdate) => api.patch<FoodDetail>(`/admin/foods/${id}`, updates),
  createFood: (input: AdminFoodCreate) => api.post<FoodDetail>('/foods/admin', input),
  createCategory: (name: string) => api.post<FoodCategory>('/admin/food-categories', { name }),
}
