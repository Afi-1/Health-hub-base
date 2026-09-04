interface ProgressBarProps {
  percent: number
  color: string
  className?: string
}

export function ProgressBar({ percent, color, className = '' }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent))
  return (
    <div className={`h-[5px] rounded-full bg-[#EEF1F7] overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out"
        style={{ width: `${clamped}%`, background: color }}
      />
    </div>
  )
}
