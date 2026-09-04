import { ApiError } from '@/api/client'

export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err instanceof ApiError) {
    if (typeof err.detail === 'string') return err.detail
    if (Array.isArray(err.detail)) {
      const first = err.detail[0] as { msg?: string } | undefined
      if (first?.msg) return first.msg
    }
    return fallback
  }
  if (err instanceof Error) return err.message
  return fallback
}
