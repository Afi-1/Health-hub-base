import type { CSSProperties } from 'react'

interface SkeletonProps {
  className?: string
  style?: CSSProperties
}

export function Skeleton({ className = '', style }: SkeletonProps) {
  return <div className={`skeleton rounded-xl ${className}`} style={style} aria-hidden="true" />
}

/** Placeholder for a list of LogRow entries. */
export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3.5 border-b border-border last:border-b-0">
          <Skeleton className="w-[34px] h-[34px] rounded-[11px]" />
          <div className="flex-1 flex flex-col gap-2">
            <Skeleton className="h-3 w-2/5" />
            <Skeleton className="h-2.5 w-1/4" />
          </div>
          <Skeleton className="h-3 w-16" />
        </div>
      ))}
    </div>
  )
}

/** Placeholder matching a TrackerCard. */
export function SkeletonTrackerCard({ variant = 'grid' }: { variant?: 'grid' | 'list' }) {
  if (variant === 'list') {
    return (
      <div className="bg-card border border-border rounded-[20px] shadow-card p-4 flex items-center gap-3.5">
        <Skeleton className="w-[46px] h-[46px] rounded-2xl" />
        <div className="flex-1 flex flex-col gap-2">
          <Skeleton className="h-3.5 w-1/3" />
          <Skeleton className="h-2.5 w-1/2" />
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      </div>
    )
  }
  return (
    <div className="bg-card border border-border rounded-[20px] shadow-card p-4 flex flex-col gap-2.5">
      <Skeleton className="w-[38px] h-[38px] rounded-[12px]" />
      <Skeleton className="h-3.5 w-1/2" />
      <Skeleton className="h-2.5 w-3/4" />
      <Skeleton className="h-1.5 w-full rounded-full mt-1" />
    </div>
  )
}

export function SkeletonChart({ height = 180 }: { height?: number }) {
  return (
    <div className="flex items-end gap-2" style={{ height }} aria-busy="true">
      {[45, 70, 55, 85, 40, 65, 75].map((h, i) => (
        <Skeleton key={i} className="flex-1 rounded-t-lg rounded-b-sm" style={{ height: `${h}%` }} />
      ))}
    </div>
  )
}
