import { api } from './client'

export interface Quote {
  text: string
  author: string
  /** "zenquotes" (fetched from zenquotes.io) or "healthhub" (curated fallback). */
  source: string
  source_url: string | null
}

export function getQuoteOfTheDay() {
  return api.get<Quote>('/quotes/today')
}
