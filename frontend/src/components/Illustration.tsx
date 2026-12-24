import type { IconName } from '@/lib/icons'
import { Icon } from './Icon'

export type Tone = 'primary' | 'lavender' | 'success' | 'warning' | 'rose' | 'balance' | 'teal' | 'muted'

interface IllustrationProps {
  icon: IconName
  tone?: Tone
  size?: number
}

const toneVar = (tone: Tone) => (tone === 'muted' ? 'var(--color-muted)' : `var(--color-${tone})`)

/**
 * A small decorative scene: a soft blob, a floating card holding the icon, and a few
 * confetti shapes, all tinted with the tracker's colour so it reads as part of the brand
 * (and adapts to dark mode through the CSS variables).
 */
export function Illustration({ icon, tone = 'primary', size = 148 }: IllustrationProps) {
  const color = toneVar(tone)
  return (
    <div className="relative shrink-0" style={{ width: size, height: size * 0.82 }} aria-hidden="true">
      <svg viewBox="0 0 180 148" width="100%" height="100%" className="absolute inset-0">
        <path
          d="M38 30c18-20 58-24 84-14s44 30 42 58-22 52-54 58-70-2-86-26S20 50 38 30z"
          fill={color}
          opacity="0.12"
        />
        <circle cx="150" cy="30" r="6" fill={color} opacity="0.35" />
        <circle cx="26" cy="104" r="4" fill={color} opacity="0.45" />
        <circle cx="160" cy="112" r="3" fill={color} opacity="0.5" />
        <path d="M30 34l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={color} opacity="0.55" />
        <path d="M148 72l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z" fill={color} opacity="0.45" />
        <rect x="118" y="118" width="22" height="6" rx="3" fill={color} opacity="0.2" />
        <rect x="40" y="122" width="34" height="6" rx="3" fill={color} opacity="0.14" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="animate-float flex items-center justify-center rounded-[22px] bg-card border border-border shadow-card-lg"
          style={{ width: size * 0.42, height: size * 0.42, transform: 'rotate(-6deg)' }}
        >
          <span style={{ color }}>
            <Icon name={icon} size={size * 0.19} strokeWidth={2.1} />
          </span>
        </div>
      </div>
    </div>
  )
}
