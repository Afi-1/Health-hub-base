import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'

export function AppLayout() {
  return (
    <div className="max-w-[480px] mx-auto min-h-screen flex flex-col bg-bg">
      <main className="flex-1 overflow-y-auto no-scrollbar">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
