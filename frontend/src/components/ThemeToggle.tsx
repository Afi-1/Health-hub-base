import { useTheme, type ThemePreference } from '@/context/theme'
import type { IconName } from '@/lib/icons'
import { Icon } from './Icon'

/** Compact sun/moon button. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolved, toggle } = useTheme()
  const next = resolved === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={toggle}
      className={`press w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-muted hover:text-text cursor-pointer ${className}`}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      <Icon name={resolved === 'dark' ? 'sun' : 'moon'} size={18} />
    </button>
  )
}

const OPTIONS: { value: ThemePreference; label: string; icon: IconName }[] = [
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'system', label: 'System', icon: 'monitor' },
]

/** Three-way picker for settings pages. */
export function ThemePicker() {
  const { preference, setPreference } = useTheme()
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme">
      {OPTIONS.map((o) => {
        const active = preference === o.value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setPreference(o.value)}
            className={`press flex flex-col items-center gap-1.5 py-3 rounded-xl border text-[12.5px] font-bold cursor-pointer ${
              active ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-subtle text-muted hover:text-text'
            }`}
          >
            <Icon name={o.icon} size={18} />
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
