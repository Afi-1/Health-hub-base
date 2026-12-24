import type { ReactNode } from 'react'
import type { IconName } from '@/lib/icons'
import { Icon } from './Icon'

interface LogRowProps {
  icon: IconName
  iconClass: string
  bgClass: string
  primaryText: ReactNode
  secondaryText: ReactNode
  meta?: ReactNode
  onDelete?: () => void
  isDeleting?: boolean
  onClick?: () => void
}

export function LogRow({ icon, iconClass, bgClass, primaryText, secondaryText, meta, onDelete, isDeleting, onClick }: LogRowProps) {
  return (
    <div
      className={`group flex items-center gap-3 px-4 py-3.5 border-b border-border last:border-b-0 transition-colors hover:bg-subtle/60 ${
        isDeleting ? 'opacity-40' : ''
      } ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className={`w-[34px] h-[34px] rounded-[11px] ${bgClass} flex items-center justify-center shrink-0`}>
        <Icon name={icon} size={16} className={iconClass} strokeWidth={2.2} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[13.5px] font-semibold text-text truncate">{primaryText}</div>
        <div className="text-[12px] text-muted font-medium mt-0.5 truncate">{secondaryText}</div>
      </div>
      {meta ? <div className="text-[12.5px] text-muted font-semibold shrink-0">{meta}</div> : null}
      {onDelete ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          disabled={isDeleting}
          className="press w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-rose hover:bg-rose-soft shrink-0 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
          aria-label="Delete entry"
        >
          <Icon name="trash" size={15} />
        </button>
      ) : null}
    </div>
  )
}
