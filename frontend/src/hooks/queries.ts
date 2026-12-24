import { useQuery } from '@tanstack/react-query'
import { admin } from '@/api/admin'
import { listFoodCategories } from '@/api/foodCatalog'
import * as mealsApi from '@/api/meals'
import * as mealLogsApi from '@/api/mealLogs'
import * as nutritionGoalsApi from '@/api/nutritionGoals'
import * as profileApi from '@/api/profile'
import { getQuoteOfTheDay } from '@/api/quotes'
import { exercise, mood, sleep, symptoms, water, weight } from '@/api/tracking'

export const queryKeys = {
  water: ['water'] as const,
  sleep: ['sleep'] as const,
  exercise: ['exercise'] as const,
  weight: ['weight'] as const,
  mood: ['mood'] as const,
  symptoms: ['symptoms'] as const,
  nutritionGoal: ['nutrition-goal'] as const,
  nutritionProgressAll: ['nutrition-progress'] as const,
  nutritionProgress: (date?: string) => ['nutrition-progress', date ?? 'today'] as const,
  meals: ['meals'] as const,
  meal: (id: string) => ['meals', id] as const,
  mealLogs: ['meal-logs'] as const,
  savedFoods: ['saved-foods'] as const,
  profile: ['profile'] as const,
  foodCategories: ['food-categories'] as const,
  quoteOfTheDay: (day: string) => ['quote', day] as const,
  admin: ['admin'] as const,
  adminStats: ['admin', 'stats'] as const,
  adminUsers: (search: string) => ['admin', 'users', search] as const,
  adminFoods: (search: string) => ['admin', 'foods', search] as const,
}

export const useWaterQuery = () => useQuery({ queryKey: queryKeys.water, queryFn: water.list })
export const useSleepQuery = () => useQuery({ queryKey: queryKeys.sleep, queryFn: sleep.list })
export const useExerciseQuery = () => useQuery({ queryKey: queryKeys.exercise, queryFn: exercise.list })
export const useWeightQuery = () => useQuery({ queryKey: queryKeys.weight, queryFn: weight.list })
export const useMoodQuery = () => useQuery({ queryKey: queryKeys.mood, queryFn: mood.list })
export const useSymptomsQuery = () => useQuery({ queryKey: queryKeys.symptoms, queryFn: symptoms.list })

export const useNutritionGoalQuery = () =>
  useQuery({ queryKey: queryKeys.nutritionGoal, queryFn: nutritionGoalsApi.nutritionGoals.get })

export const useNutritionProgressQuery = (date?: string) =>
  useQuery({ queryKey: queryKeys.nutritionProgress(date), queryFn: () => nutritionGoalsApi.nutritionGoals.progress(date) })

export const useMealsQuery = () => useQuery({ queryKey: queryKeys.meals, queryFn: mealsApi.meals.list })

export const useMealQuery = (id: string) =>
  useQuery({ queryKey: queryKeys.meal(id), queryFn: () => mealsApi.meals.get(id), enabled: !!id })

export const useMealLogsQuery = () => useQuery({ queryKey: queryKeys.mealLogs, queryFn: mealLogsApi.mealLogs.list })

export const useSavedFoodsQuery = () => useQuery({ queryKey: queryKeys.savedFoods, queryFn: mealsApi.savedFoods.list })

export const useProfileQuery = () => useQuery({ queryKey: queryKeys.profile, queryFn: profileApi.profile.get })

export const useFoodCategoriesQuery = () =>
  useQuery({ queryKey: queryKeys.foodCategories, queryFn: listFoodCategories, staleTime: 5 * 60_000 })

export const useAdminStatsQuery = () => useQuery({ queryKey: queryKeys.adminStats, queryFn: admin.stats })
export const useAdminUsersQuery = (search: string) =>
  useQuery({ queryKey: queryKeys.adminUsers(search), queryFn: () => admin.users(search || undefined), placeholderData: (prev) => prev })
export const useAdminFoodsQuery = (search: string) =>
  useQuery({ queryKey: queryKeys.adminFoods(search), queryFn: () => admin.foods(search || undefined), placeholderData: (prev) => prev })

/** Health quote of the day; keyed by local date so it rolls over at midnight. */
export function useQuoteOfTheDayQuery() {
  const day = new Date().toLocaleDateString('en-CA')
  return useQuery({
    queryKey: queryKeys.quoteOfTheDay(day),
    queryFn: getQuoteOfTheDay,
    staleTime: 6 * 60 * 60 * 1000,
    retry: 1,
  })
}
