import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { Logo } from '@/components/Logo'
import { ThemeToggle } from '@/components/ThemeToggle'
import type { IconName } from '@/lib/icons'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children?: ReactNode
  icon?: IconName
}

const HIGHLIGHTS: { icon: IconName; text: string }[] = [
  { icon: 'droplet', text: 'Water, sleep, exercise, weight and mood in one place' },
  { icon: 'fork', text: 'Nutrition tracking backed by the USDA food database' },
  { icon: 'bars', text: 'Weekly and monthly insights that show real patterns' },
  { icon: 'journal', text: 'A symptom journal to share with your doctor' },
]

export function AuthLayout({ title, subtitle, children, icon }: AuthLayoutProps) {
  return (
    <div className="min-h-dvh bg-bg lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Brand panel (desktop) */}
      <aside className="hidden lg:flex relative overflow-hidden flex-col justify-between p-12 text-white bg-[linear-gradient(150deg,var(--color-primary),var(--color-lavender)_60%,var(--color-rose))]">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10" aria-hidden="true" />
        <div className="absolute bottom-10 -left-20 w-72 h-72 rounded-full bg-white/10" aria-hidden="true" />
        <Link to="/" className="relative inline-flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
            <Icon name="heart" size={22} />
          </span>
          <span className="text-[20px] font-extrabold tracking-tight">HealthHub</span>
        </Link>
        <div className="relative max-w-[440px]">
          <h2 className="text-[34px] font-extrabold leading-tight tracking-tight">Small daily habits, big changes.</h2>
          <p className="text-white/80 text-[15px] mt-3 leading-relaxed">Track what matters, see how it connects, and build routines that stick.</p>
          <ul className="mt-8 flex flex-col gap-3.5">
            {HIGHLIGHTS.map((h) => (
              <li key={h.text} className="flex items-center gap-3 text-[14px] font-semibold">
                <span className="w-9 h-9 rounded-xl bg-white/18 flex items-center justify-center shrink-0">
                  <Icon name={h.icon} size={17} />
                </span>
                {h.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative text-white/70 text-[12.5px]">Your data stays private to your account.</div>
      </aside>

      {/* Form */}
      <main className="relative min-h-dvh flex flex-col hero-glow lg:bg-none">
        <div className="flex items-center justify-between px-6 pt-6">
          <Link to="/" className="lg:invisible">
            <Logo size={34} withText />
          </Link>
          <ThemeToggle />
        </div>
        <div className="flex-1 flex items-center justify-center px-6 py-10">
          <div className="w-full max-w-[400px] animate-page">
            {icon ? (
              <div className="w-14 h-14 rounded-2xl bg-primary-soft flex items-center justify-center mb-6">
                <Icon name={icon} size={26} className="text-primary" />
              </div>
            ) : null}
            <h1 className="text-[26px] font-extrabold tracking-tight text-text mb-1.5">{title}</h1>
            <p className="text-[14.5px] text-muted mb-8">{subtitle}</p>
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
