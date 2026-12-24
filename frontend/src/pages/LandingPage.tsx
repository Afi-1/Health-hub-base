import { Link } from 'react-router-dom'
import { Button } from '@/components/Button'
import { Icon } from '@/components/Icon'
import { Logo } from '@/components/Logo'
import { ProgressBar } from '@/components/ProgressBar'
import { ProgressRing } from '@/components/ProgressRing'
import { ThemeToggle } from '@/components/ThemeToggle'
import type { IconName } from '@/lib/icons'

const FEATURES: { icon: IconName; title: string; text: string; text_class: string; bg: string }[] = [
  { icon: 'droplet', title: 'Hydration', text: 'One-tap logging with a daily goal ring that fills as you drink.', text_class: 'text-primary', bg: 'bg-primary-soft' },
  { icon: 'fork', title: 'Nutrition', text: 'Search 300,000+ USDA foods, build reusable meals and hit your macros.', text_class: 'text-balance', bg: 'bg-balance-soft' },
  { icon: 'moon', title: 'Sleep', text: 'Log bedtimes and quality, then see how your rest trends week to week.', text_class: 'text-lavender', bg: 'bg-lavender-soft' },
  { icon: 'activity', title: 'Exercise', text: 'Track workouts and active minutes against a daily target.', text_class: 'text-success', bg: 'bg-success-soft' },
  { icon: 'smile', title: 'Mood', text: 'A 5-second check-in with notes, so you notice what lifts you up.', text_class: 'text-rose', bg: 'bg-rose-soft' },
  { icon: 'journal', title: 'Symptom journal', text: 'Record symptoms and severity to share a clear picture with your doctor.', text_class: 'text-teal', bg: 'bg-teal-soft' },
]

const STEPS = [
  { n: '1', title: 'Create a free account', text: 'Sign up with your email in under a minute.' },
  { n: '2', title: 'Log as you go', text: 'Water, meals, sleep, workouts and mood, each in a couple of taps.' },
  { n: '3', title: 'Spot your patterns', text: 'Insights turn your logs into weekly and monthly trends.' },
]

export function LandingPage() {
  return (
    <div className="min-h-dvh bg-bg text-text overflow-x-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-40 bg-bg/80 backdrop-blur-md border-b border-border">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 h-16 flex items-center gap-3">
          <Logo size={34} withText />
          <nav className="hidden md:flex items-center gap-7 ml-10 text-[14px] font-semibold text-muted">
            <a href="#features" className="hover:text-text">Features</a>
            <a href="#how" className="hover:text-text">How it works</a>
            <a href="#install" className="hover:text-text">Install</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link to="/login" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative hero-glow">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 pt-14 pb-16 lg:pt-24 lg:pb-24 grid gap-14 lg:grid-cols-[1.05fr_1fr] items-center">
          <div className="animate-page">
            <span className="inline-flex items-center gap-2 rounded-full bg-card border border-border px-3 py-1.5 text-[12.5px] font-bold text-muted shadow-card">
              <span className="w-2 h-2 rounded-full bg-success" /> Free · works on phone and desktop
            </span>
            <h1 className="mt-6 text-[40px] sm:text-[52px] lg:text-[60px] font-extrabold tracking-tight leading-[1.04]">
              Your whole day of{' '}
              <span className="bg-[linear-gradient(120deg,var(--color-primary),var(--color-lavender),var(--color-rose))] bg-clip-text text-transparent">wellness</span>, in one place.
            </h1>
            <p className="mt-5 text-[16.5px] lg:text-[18px] text-muted leading-relaxed max-w-[540px]">
              HealthHub brings water, nutrition, sleep, exercise, weight, mood and symptoms together, so you can see how your habits connect and build routines that last.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register">
                <Button className="px-7">
                  Start tracking free <Icon name="chevronRight" size={16} />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" className="px-7">I have an account</Button>
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-6 text-[13px] font-semibold text-muted">
              <span className="inline-flex items-center gap-1.5"><Icon name="shield" size={16} className="text-success" /> Private by default</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="moon" size={16} className="text-lavender" /> Dark mode</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="download" size={16} className="text-primary" /> Installable</span>
            </div>
          </div>

          <HeroPreview />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-[1160px] px-5 sm:px-8 py-20 scroll-mt-16">
        <div className="max-w-[620px]">
          <div className="text-[13px] font-bold text-primary uppercase tracking-wider">Everything in one app</div>
          <h2 className="mt-2 text-[30px] sm:text-[38px] font-extrabold tracking-tight leading-tight">Six trackers, one clear picture</h2>
          <p className="mt-3 text-[16px] text-muted">Stop juggling apps. Each tracker is fast on its own, and together they show the full story.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="group bg-card border border-border rounded-[22px] p-6 shadow-card hover:shadow-card-lg hover:-translate-y-1 transition-all">
              <span className={`w-12 h-12 rounded-2xl ${f.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <Icon name={f.icon} size={22} className={f.text_class} />
              </span>
              <h3 className="mt-5 text-[17px] font-bold">{f.title}</h3>
              <p className="mt-1.5 text-[14px] text-muted leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-[22px] border border-border bg-card shadow-card p-6 sm:p-8 grid gap-6 md:grid-cols-[1fr_auto] items-center">
          <div className="flex items-start gap-4">
            <span className="w-12 h-12 rounded-2xl bg-warning-soft flex items-center justify-center shrink-0">
              <Icon name="bars" size={22} className="text-warning" />
            </span>
            <div>
              <h3 className="text-[17px] font-bold">Insights that connect the dots</h3>
              <p className="mt-1.5 text-[14px] text-muted leading-relaxed max-w-[560px]">
                7- and 30-day charts for calories, water, sleep, exercise, weight and mood, with goal lines and table views, so trends are obvious at a glance.
              </p>
            </div>
          </div>
          <Link to="/register">
            <Button variant="soft">See your insights</Button>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-card border-y border-border scroll-mt-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 py-20">
          <h2 className="text-[30px] sm:text-[38px] font-extrabold tracking-tight text-center">Up and running in a minute</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="text-center md:text-left">
                <span className="inline-flex w-11 h-11 rounded-2xl items-center justify-center text-white font-extrabold text-[17px] bg-[linear-gradient(135deg,var(--color-primary),var(--color-lavender))] shadow-[0_8px_20px_-8px_var(--color-primary)]">
                  {s.n}
                </span>
                <h3 className="mt-4 text-[17px] font-bold">{s.title}</h3>
                <p className="mt-1.5 text-[14px] text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Install / CTA */}
      <section id="install" className="mx-auto max-w-[1160px] px-5 sm:px-8 py-20 scroll-mt-16">
        <div className="relative overflow-hidden rounded-[28px] p-8 sm:p-12 text-white bg-[linear-gradient(135deg,var(--color-primary),var(--color-lavender)_65%,var(--color-rose))]">
          <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-white/10" aria-hidden="true" />
          <div className="absolute right-40 -bottom-24 w-56 h-56 rounded-full bg-white/10" aria-hidden="true" />
          <div className="relative max-w-[560px]">
            <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-tight leading-tight">Install it like an app</h2>
            <p className="mt-3 text-white/85 text-[15.5px] leading-relaxed">
              HealthHub is a progressive web app. Add it to your home screen or desktop from your browser's menu for a full-screen app that opens instantly, even offline.
            </p>
            <Link to="/register" className="inline-block mt-7">
              <button type="button" className="press rounded-2xl bg-white text-[#172B4D] px-7 py-3.5 text-[14.5px] font-bold shadow-float cursor-pointer">
                Create your free account
              </button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center gap-3 justify-between text-[13px] text-muted">
          <Logo size={28} withText />
          <span>HealthHub is a wellness tracker, not a medical device. Always consult a professional about health concerns.</span>
        </div>
      </footer>
    </div>
  )
}

/** A static, illustrative mock of the dashboard built from the real components. */
function HeroPreview() {
  const rows = [
    { label: 'Water', value: '1,750 / 2,000 ml', pct: 88, color: 'var(--color-primary)', icon: 'droplet' as const, text: 'text-primary', bg: 'bg-primary-soft' },
    { label: 'Nutrition', value: '1,420 / 2,100 kcal', pct: 68, color: 'var(--color-balance)', icon: 'fork' as const, text: 'text-balance', bg: 'bg-balance-soft' },
    { label: 'Exercise', value: '35 / 30 min', pct: 100, color: 'var(--color-success)', icon: 'activity' as const, text: 'text-success', bg: 'bg-success-soft' },
    { label: 'Sleep', value: '7h 20m / 8h', pct: 92, color: 'var(--color-lavender)', icon: 'moon' as const, text: 'text-lavender', bg: 'bg-lavender-soft' },
  ]
  return (
    <div className="relative mx-auto w-full max-w-[480px] animate-page [animation-delay:120ms]" aria-label="Preview of the HealthHub dashboard" role="img">
      <div className="absolute -inset-6 rounded-[40px] bg-[linear-gradient(135deg,var(--color-primary),var(--color-lavender))] opacity-15 blur-2xl" aria-hidden="true" />
      <div className="relative rounded-[28px] border border-border bg-card shadow-card-lg p-5 sm:p-6">
        <div className="rounded-[22px] p-5 text-white bg-[linear-gradient(135deg,var(--color-primary),var(--color-lavender))] flex items-center gap-5">
          <ProgressRing percent={67} size={92} strokeWidth={9} color="#fff" trackColor="rgba(255,255,255,0.25)">
            <span className="text-[24px] font-extrabold leading-none">4</span>
            <span className="text-[10px] font-semibold text-white/80 mt-0.5">of 6 today</span>
          </ProgressRing>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-white/75">Today's check-ins</div>
            <div className="text-[17px] font-extrabold mt-1 leading-snug">2 more to complete your day</div>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-4">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center gap-3">
              <span className={`w-9 h-9 rounded-xl ${r.bg} flex items-center justify-center shrink-0`}>
                <Icon name={r.icon} size={17} className={r.text} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-[12.5px]">
                  <span className="font-bold text-text">{r.label}</span>
                  <span className="font-semibold text-muted">{r.value}</span>
                </div>
                <ProgressBar percent={r.pct} color={r.color} className="mt-1.5" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="hidden sm:flex absolute -left-10 bottom-10 items-center gap-2.5 rounded-2xl border border-border bg-elevated shadow-float px-3.5 py-2.5 animate-float">
        <span className="text-[22px]">😄</span>
        <div>
          <div className="text-[12.5px] font-bold text-text">Feeling great</div>
          <div className="text-[11px] text-muted">Mood check-in · 9:12 AM</div>
        </div>
      </div>
      <div className="hidden sm:flex absolute -right-6 -top-5 items-center gap-2 rounded-2xl border border-border bg-elevated shadow-float px-3.5 py-2.5 animate-float [animation-delay:1.5s]">
        <span className="w-7 h-7 rounded-lg bg-success-soft flex items-center justify-center">
          <Icon name="check" size={15} strokeWidth={3} className="text-success" />
        </span>
        <span className="text-[12.5px] font-bold text-text">Water goal reached!</span>
      </div>
    </div>
  )
}
