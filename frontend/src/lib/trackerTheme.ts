import type { IconName } from '@/components/Icon'

export interface TrackerTheme {
  key: string
  label: string
  icon: IconName
  textClass: string
  bgClass: string
  barColor: string
  route: string
}

export const TRACKERS: TrackerTheme[] = [
  { key: 'water', label: 'Water', icon: 'droplet', textClass: 'text-primary', bgClass: 'bg-primary-soft', barColor: '#4F7DF3', route: '/track/water' },
  { key: 'nutrition', label: 'Nutrition', icon: 'fork', textClass: 'text-balance', bgClass: 'bg-balance-soft', barColor: '#731B9C', route: '/nutrition/goal' },
  { key: 'sleep', label: 'Sleep', icon: 'moon', textClass: 'text-lavender', bgClass: 'bg-lavender-soft', barColor: '#8B7CF6', route: '/track/sleep' },
  { key: 'exercise', label: 'Exercise', icon: 'activity', textClass: 'text-success', bgClass: 'bg-success-soft', barColor: '#35B779', route: '/track/exercise' },
  { key: 'weight', label: 'Weight', icon: 'trend', textClass: 'text-warning', bgClass: 'bg-warning-soft', barColor: '#F4B942', route: '/track/weight' },
  { key: 'mood', label: 'Mood', icon: 'smile', textClass: 'text-rose', bgClass: 'bg-rose-soft', barColor: '#E8739C', route: '/track/mood' },
]

export const DEFAULT_WATER_GOAL_ML = 2000
export const DEFAULT_SLEEP_GOAL_HOURS = 8
export const DEFAULT_EXERCISE_GOAL_MINUTES = 30

export const MOOD_LABELS = ['Rough', 'Low', 'Okay', 'Good', 'Great']
