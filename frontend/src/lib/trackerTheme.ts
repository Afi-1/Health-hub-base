import type { Tone } from '@/components/Illustration'
import type { IconName } from './icons'

export interface TrackerTheme {
  key: 'water' | 'nutrition' | 'sleep' | 'exercise' | 'weight' | 'mood'
  label: string
  icon: IconName
  tone: Tone
  textClass: string
  bgClass: string
  /** Gradient tile + matching coloured glow (classes defined in index.css). */
  gradClass: string
  glowClass: string
  /** CSS colour (a theme variable, so it adapts to dark mode). */
  color: string
  route: string
  blurb: string
}

export const TRACKERS: TrackerTheme[] = [
  { key: 'water', label: 'Water', icon: 'droplet', tone: 'primary', textClass: 'text-primary', bgClass: 'bg-primary-soft', gradClass: 'bg-grad-primary', glowClass: 'glow-primary', color: 'var(--color-primary)', route: '/track/water', blurb: 'Stay hydrated through the day' },
  { key: 'nutrition', label: 'Nutrition', icon: 'fork', tone: 'balance', textClass: 'text-balance', bgClass: 'bg-balance-soft', gradClass: 'bg-grad-balance', glowClass: 'glow-balance', color: 'var(--color-balance)', route: '/nutrition', blurb: 'Calories, macros and meals' },
  { key: 'sleep', label: 'Sleep', icon: 'moon', tone: 'lavender', textClass: 'text-lavender', bgClass: 'bg-lavender-soft', gradClass: 'bg-grad-lavender', glowClass: 'glow-lavender', color: 'var(--color-lavender)', route: '/track/sleep', blurb: 'Duration and quality of rest' },
  { key: 'exercise', label: 'Exercise', icon: 'activity', tone: 'success', textClass: 'text-success', bgClass: 'bg-success-soft', gradClass: 'bg-grad-success', glowClass: 'glow-success', color: 'var(--color-success)', route: '/track/exercise', blurb: 'Workouts and active minutes' },
  { key: 'weight', label: 'Weight', icon: 'trend', tone: 'warning', textClass: 'text-warning', bgClass: 'bg-warning-soft', gradClass: 'bg-grad-warning', glowClass: 'glow-warning', color: 'var(--color-warning)', route: '/track/weight', blurb: 'Track your trend over time' },
  { key: 'mood', label: 'Mood', icon: 'smile', tone: 'rose', textClass: 'text-rose', bgClass: 'bg-rose-soft', gradClass: 'bg-grad-rose', glowClass: 'glow-rose', color: 'var(--color-rose)', route: '/track/mood', blurb: 'Check in with how you feel' },
]

export const JOURNAL_THEME = {
  label: 'Symptom Journal',
  icon: 'journal' as IconName,
  tone: 'teal' as Tone,
  textClass: 'text-teal',
  bgClass: 'bg-teal-soft',
  gradClass: 'bg-grad-teal',
  glowClass: 'glow-teal',
  color: 'var(--color-teal)',
  route: '/journal',
}

export const DEFAULT_WATER_GOAL_ML = 2000
export const DEFAULT_SLEEP_GOAL_HOURS = 8
export const DEFAULT_EXERCISE_GOAL_MINUTES = 30

export const MOOD_LABELS = ['Rough', 'Low', 'Okay', 'Good', 'Great']
export const MOOD_EMOJI = ['😣', '😕', '😐', '🙂', '😄']

export const SEVERITY_LABELS = ['Very mild', 'Mild', 'Moderate', 'Severe', 'Very severe']
