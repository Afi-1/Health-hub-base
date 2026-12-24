import { useEffect, useState } from 'react'
import { Icon } from './Icon'

export function OfflineBanner() {
  const [online, setOnline] = useState(() => navigator.onLine)

  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])

  if (online) return null
  return (
    <div role="status" className="sticky top-14 lg:top-0 z-20 bg-warning-soft text-warning border-b border-border animate-fade-in">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10 py-2 flex items-center gap-2 text-[12.5px] font-semibold">
        <Icon name="cloudOff" size={15} />
        You're offline. Showing your last synced data; new entries need a connection.
      </div>
    </div>
  )
}
