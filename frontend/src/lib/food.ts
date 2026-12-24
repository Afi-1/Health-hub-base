import type { FoodDetail } from '@/api/types'

/** USDA names often arrive as "RICE, WHITE, COOKED": make them readable. */
export function prettyFoodName(name: string): string {
  if (name !== name.toUpperCase()) return name
  const lower = name.toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

/** Scale per-100 g nutrition facts to a serving × quantity. */
export function scaleNutrition(food: FoodDetail, grams: number) {
  const f = food.nutrition_facts
  const k = grams / 100
  return {
    kcal: Math.round((f?.calories_kcal ?? 0) * k),
    protein: Math.round((f?.protein_g ?? 0) * k * 10) / 10,
    carbs: Math.round((f?.carbs_g ?? 0) * k * 10) / 10,
    fat: Math.round((f?.fat_g ?? 0) * k * 10) / 10,
  }
}
