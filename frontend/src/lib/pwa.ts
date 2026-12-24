// Name must match the runtimeCaching cacheName for API responses in vite.config.ts.
export const API_CACHE_NAME = 'healthhub-api'

export async function clearApiCache(): Promise<void> {
  if (typeof caches === 'undefined') return
  try {
    await caches.delete(API_CACHE_NAME)
  } catch {
    // Cache storage unavailable (private mode, old browser): nothing to clear.
  }
}
