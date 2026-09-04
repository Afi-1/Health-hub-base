import { api } from './client'
import type { TokenResponse, UserRead } from './types'

export function register(email: string, password: string) {
  return api.post<UserRead>('/auth/register', { email, password })
}

export function login(email: string, password: string) {
  return api.post<TokenResponse>('/auth/login', { email, password })
}

export function refresh() {
  return api.post<TokenResponse>('/auth/refresh')
}

export function getMe() {
  return api.get<UserRead>('/auth/me')
}

export function logout() {
  return api.post<void>('/auth/logout')
}

export function requestPasswordReset(email: string) {
  return api.post<{ detail: string }>('/auth/request-password-reset', { email })
}

export function resetPassword(token: string, new_password: string) {
  return api.post<{ detail: string }>('/auth/reset-password', { token, new_password })
}

export function verifyEmail(token: string) {
  return api.post<{ detail: string }>('/auth/verify-email', { token })
}

export function requestVerification(email: string) {
  return api.post<{ detail: string }>('/auth/request-verification', { email })
}
