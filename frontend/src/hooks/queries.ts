import { useQuery } from '@tanstack/react-query'
import * as mealsApi from '@/api/meals'
import * as mealLogsApi from '@/api/mealLogs'
import * as nutritionGoalsApi from '@/api/nutritionGoals'
import * as profileApi from '@/api/profile'
import { water, sleep, exercise, weight, mood } from '@/api/tracking'

export const queryKeys = {
  water: ['water'] as const,
  sleep: ['sleep'] as const,
  exercise: ['exercise'] as const,
  weight: ['weight'] as const,
  mood: ['mood'] as const,
  nutritionGoal: ['nutrition-goal'] as const,
  nutritionProgress: (date?: string) => ['nutrition-progress', date ?? 'today'] as const,
  meals: ['meals'] as const,
  meal: (id: string) => ['meals', id] as const,
  mealLogs: ['meal-logs'] as const,
  savedFoods: ['saved-foods'] as const,
  profile: ['profile'] as const,
}

export const useWaterQuery = () => useQuery({ queryKey: queryKeys.water, queryFn: water.list })
export const useSleepQuery = () => useQuery({ queryKey: queryKeys.sleep, queryFn: sleep.list })
export const useExerciseQuery = () => useQuery({ queryKey: queryKeys.exercise, queryFn: exercise.list })
export const useWeightQuery = () => useQuery({ queryKey: queryKeys.weight, queryFn: weight.list })
export const useMoodQuery = () => useQuery({ queryKey: queryKeys.mood, queryFn: mood.list })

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
