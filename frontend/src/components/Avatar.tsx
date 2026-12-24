interface AvatarProps {
  label: string
  src?: string | null
  size?: number
}

const GRADIENTS = [
  ['var(--color-primary)', 'var(--color-lavender)'],
  ['var(--color-balance)', 'var(--color-rose)'],
  ['var(--color-success)', 'var(--color-teal)'],
  ['var(--color-warning)', 'var(--color-rose)'],
]

export function Avatar({ label, src, size = 44 }: AvatarProps) {
  const initial = label.trim().charAt(0).toUpperCase() || '?'
  const radius = size * 0.32
  if (src) {
    return (
      <img
        src={src}
        alt={label}
        className="object-cover shrink-0 border border-border"
        style={{ width: size, height: size, borderRadius: radius }}
      />
    )
  }
  const [from, to] = GRADIENTS[initial.charCodeAt(0) % GRADIENTS.length]
  return (
    <span
      role="img"
      aria-label={label}
      className="flex items-center justify-center text-white font-bold shrink-0"
      style={{ width: size, height: size, borderRadius: radius, fontSize: size * 0.4, background: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      {initial}
    </span>
  )
}
