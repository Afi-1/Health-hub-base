import { registerSW } from 'virtual:pwa-register'
import { toast } from './toast'

/** Registers the service worker (production builds only) and announces offline readiness/updates. */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const updateSW = registerSW({
    onNeedRefresh() {
      toast.info('A new version of HealthHub is available. Updating…')
      setTimeout(() => updateSW(true), 1500)
    },
    onOfflineReady() {
      toast.success('HealthHub is ready to work offline')
    },
  })
}
