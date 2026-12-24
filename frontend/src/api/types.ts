// Mirrors backend Pydantic schemas field-for-field (snake_case, as sent over the wire).

export interface TokenResponse {
  access_token: string
  token_type: string
}

export interface UserRead {
  id: string
  email: string
  role: 'user' | 'admin'
  is_verified: boolean
}

// ---- Tracking ----

export interface WaterIntakeLog {
  id: string
  amount_ml: number
  logged_at: string
  created_at: string
}

export interface SleepLog {
  id: string
  sleep_start: string
  sleep_end: string
  quality_rating: number | null
  created_at: string
}

export interface ExerciseLog {
  id: string
  activity_type: string
  duration_minutes: number
  intensity: 'low' | 'moderate' | 'high' | null
  logged_at: string
  created_at: string
}

export interface WeightLog {
  id: string
  weight_kg: number
  logged_at: string
  created_at: string
}

export interface MoodCheckin {
  id: string
  mood_rating: number
  notes: string | null
  logged_at: string
  created_at: string
}

export interface SymptomEntry {
  id: string
  title: string
  description: string | null
  severity: number | null
  logged_at: string
  created_at: string
}

// ---- Food catalog ----

export interface FoodCategory {
  id: string
  name: string
}

export interface ServingSize {
  id: string
  label: string
  grams: number
}

export interface FoodNutritionFacts {
  calories_kcal: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number | null
  sugar_g: number | null
  sodium_mg: number | null
  data_source: 'external_api' | 'admin_curated' | 'user_entered'
  is_estimate: boolean
}

export interface FoodMicronutrient {
  name: string
  amount: number
  unit: string
}

export interface FoodListItem {
  id: string
  name: string
  category: FoodCategory | null
  created_at: string
}

export interface FoodDetail {
  id: string
  name: string
  category: FoodCategory | null
  nutrition_facts: FoodNutritionFacts | null
  micronutrients: FoodMicronutrient[]
  allergens: string[]
  serving_sizes: ServingSize[]
  created_at: string
}

// ---- Saved foods / meal builder ----

export interface SavedFood {
  id: string
  food: FoodListItem
  created_at: string
}

export interface NutritionTotals {
  calories_kcal: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
  sugar_g: number
  sodium_mg: number
}

export interface MealItem {
  id: string
  food: FoodListItem
  serving_size: ServingSize
  quantity: number
  nutrition: NutritionTotals
  created_at: string
}

export interface Meal {
  id: string
  name: string
  items: MealItem[]
  total_nutrition: NutritionTotals
  created_at: string
}

// ---- Meal logging ----

export interface MealLogItem {
  id: string
  food: FoodListItem
  serving_size: ServingSize
  quantity: number
  nutrition: NutritionTotals
  created_at: string
}

export interface MealLog {
  id: string
  meal_id: string | null
  name: string
  logged_at: string
  items: MealLogItem[]
  total_nutrition: NutritionTotals
  created_at: string
}

// ---- Nutrition goals ----

export interface NutritionGoal {
  id: string
  calories_kcal: number | null
  protein_g: number | null
  carbs_g: number | null
  fat_g: number | null
  created_at: string
}

export interface NutritionProgress {
  date: string
  goal: NutritionGoal
  consumed: NutritionTotals
  remaining_calories_kcal: number | null
  remaining_protein_g: number | null
  remaining_carbs_g: number | null
  remaining_fat_g: number | null
}

export interface ExternalFoodSearchResult {
  external_id: string
  name: string
}

// ---- Admin ----

export interface AdminUser {
  id: string
  email: string
  role: 'user' | 'admin'
  is_active: boolean
  is_verified: boolean
  created_at: string
}

export interface AdminFoodListItem {
  id: string
  name: string
  category: FoodCategory | null
  is_active: boolean
  external_source_name: string | null
  created_at: string
}

export interface AdminStats {
  total_users: number
  active_users: number
  verified_users: number
  admins: number
  total_foods: number
  active_foods: number
  food_categories: number
}
