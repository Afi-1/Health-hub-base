interface AvatarProps {
  label: string
  size?: number
  color?: string
}

export function Avatar({ label, size = 44, color = 'var(--color-balance)' }: AvatarProps) {
  const initial = label.trim().charAt(0).toUpperCase() || '?'
  return (
    <span
      className="rounded-2xl flex items-center justify-center text-white font-bold shrink-0"
      style={{ width: size, height: size, background: color, fontSize: size * 0.4, borderRadius: size * 0.3 }}
    >
      {initial}
    </span>
  )
}
