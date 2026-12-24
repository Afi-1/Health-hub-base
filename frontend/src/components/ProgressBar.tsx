interface ProgressBarProps {
  percent: number
  color: string
  className?: string
}

export function ProgressBar({ percent, color, className = '' }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent))
  return (
    <div
      className={`${/\bh-/.test(className) ? '' : 'h-1.5'} rounded-full bg-track overflow-hidden ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${clamped}%`, background: `linear-gradient(90deg, color-mix(in oklab, ${color} 55%, white), ${color})` }} />
    </div>
  )
}
