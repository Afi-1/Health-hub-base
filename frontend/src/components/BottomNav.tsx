import { NavLink } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

const items: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/track', label: 'Track', icon: 'grid' },
  { to: '/insights', label: 'Insights', icon: 'bars' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

export function BottomNav() {
  return (
    <nav className="shrink-0 flex items-stretch bg-card border-t border-border px-2 pt-2 pb-[calc(env(safe-area-inset-bottom,0px)+8px)] shadow-[0_-4px_16px_rgba(23,43,77,0.04)]">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className="flex-1 flex flex-col items-center gap-1 py-2"
        >
          {({ isActive }) => (
            <>
              <Icon name={item.icon} size={21} className={isActive ? 'text-primary' : 'text-muted'} />
              <span className={`text-[10.5px] font-bold ${isActive ? 'text-primary' : 'text-muted'}`}>
                {item.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
