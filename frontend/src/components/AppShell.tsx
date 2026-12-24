import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/auth'
import { useDisplayIdentity } from '@/hooks/useDisplayName'
import type { IconName } from '@/lib/icons'
import { Avatar } from './Avatar'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { OfflineBanner } from './OfflineBanner'
import { ThemeToggle } from './ThemeToggle'
import { VerifyEmailBanner } from './VerifyEmailBanner'

interface NavItem {
  to: string
  label: string
  icon: IconName
  end?: boolean
}

const NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: 'home' },
  { to: '/track', label: 'Track', icon: 'grid' },
  { to: '/nutrition', label: 'Nutrition', icon: 'fork' },
  { to: '/journal', label: 'Journal', icon: 'journal' },
  { to: '/insights', label: 'Insights', icon: 'bars' },
]

const MOBILE_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Home', icon: 'home' },
  { to: '/track', label: 'Track', icon: 'grid' },
  { to: '/nutrition', label: 'Food', icon: 'fork' },
  { to: '/insights', label: 'Insights', icon: 'bars' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

export function AppShell() {
  const location = useLocation()

  // New page, start at the top (the browser keeps the old scroll position otherwise).
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  return (
    <div className="app-bg min-h-dvh bg-bg lg:pl-[264px]">
      <Sidebar />
      <MobileTopBar />
      <OfflineBanner />
      <main className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-10 pt-4 sm:pt-6 lg:pt-10 pb-[calc(env(safe-area-inset-bottom,0px)+104px)] lg:pb-14">
        <VerifyEmailBanner />
        {/* Keyed by path so each navigation replays the entrance animation. */}
        <div key={location.pathname} className="animate-page">
          <Outlet />
        </div>
      </main>
      <MobileTabBar />
    </div>
  )
}

function Sidebar() {
  const { user } = useAuth()
  const { name, avatarUrl, email } = useDisplayIdentity()

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[264px] flex-col bg-card border-r border-border px-4 py-6 z-30">
      <Link to="/dashboard" className="px-2 mb-8">
        <Logo size={38} withText />
      </Link>

      <nav className="flex flex-col gap-1" aria-label="Main">
        {NAV.map((item) => (
          <SidebarLink key={item.to} item={item} />
        ))}
        {user?.role === 'admin' ? (
          <>
            <div className="text-[11px] font-bold text-muted uppercase tracking-wider px-3 mt-6 mb-1.5">Admin</div>
            <SidebarLink item={{ to: '/admin', label: 'Admin Console', icon: 'shield' }} />
          </>
        ) : null}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <div className="flex items-center justify-between px-2">
          <span className="text-[12px] font-semibold text-muted">Appearance</span>
          <ThemeToggle />
        </div>
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `press flex items-center gap-3 p-2.5 rounded-2xl border ${isActive ? 'border-primary bg-primary-soft' : 'border-border hover:bg-subtle'}`
          }
        >
          <Avatar label={name} src={avatarUrl} size={40} />
          <div className="min-w-0 flex-1">
            <div className="text-[13.5px] font-bold text-text truncate capitalize">{name}</div>
            <div className="text-[11.5px] text-muted truncate">{email}</div>
          </div>
          <Icon name="settings" size={16} className="text-muted shrink-0" />
        </NavLink>
      </div>
    </aside>
  )
}

function SidebarLink({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `press group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-semibold ${
          isActive ? 'bg-grad-button text-white shadow-[0_10px_22px_-10px_var(--color-lavender)]' : 'text-muted hover:text-text hover:bg-subtle'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon name={item.icon} size={19} strokeWidth={isActive ? 2.4 : 2} />
          <span>{item.label}</span>
          {isActive ? <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white" /> : null}
        </>
      )}
    </NavLink>
  )
}

function MobileTopBar() {
  const { user } = useAuth()
  const { name, avatarUrl } = useDisplayIdentity()
  return (
    <header className="lg:hidden sticky top-0 z-30 bg-bg/85 backdrop-blur-md border-b border-border">
      <div className="flex items-center gap-2 px-4 sm:px-6 h-14 pt-[env(safe-area-inset-top,0px)] box-content">
        <Link to="/dashboard" aria-label="HealthHub home">
          <Logo size={32} withText />
        </Link>
        <div className="ml-auto flex items-center gap-2">
          {user?.role === 'admin' ? (
            <Link to="/admin" className="press w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-muted" aria-label="Admin console">
              <Icon name="shield" size={18} />
            </Link>
          ) : null}
          <Link to="/journal" className="press w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-muted" aria-label="Symptom journal">
            <Icon name="journal" size={18} />
          </Link>
          <ThemeToggle />
          <Link to="/profile" aria-label="Profile" className="sm:hidden">
            <Avatar label={name} src={avatarUrl} size={36} />
          </Link>
        </div>
      </div>
    </header>
  )
}

function MobileTabBar() {
  return (
    <nav
      aria-label="Main"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/92 backdrop-blur-md border-t border-border px-2 pt-1.5 pb-[calc(env(safe-area-inset-bottom,0px)+6px)]"
    >
      <div className="mx-auto max-w-[560px] flex items-stretch">
        {MOBILE_NAV.map((item) => (
          <NavLink key={item.to} to={item.to} className="flex-1 flex flex-col items-center gap-1 py-1.5">
            {({ isActive }) => (
              <>
                <span className={`w-12 h-8 rounded-full flex items-center justify-center transition-colors ${isActive ? 'bg-grad-button shadow-[0_8px_18px_-8px_var(--color-lavender)]' : ''}`}>
                  <Icon name={item.icon} size={20} strokeWidth={isActive ? 2.4 : 2} className={isActive ? 'text-white' : 'text-muted'} />
                </span>
                <span className={`text-[10.5px] font-bold ${isActive ? 'text-primary' : 'text-muted'}`}>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
