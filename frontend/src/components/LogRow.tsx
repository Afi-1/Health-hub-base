import { Icon, type IconName } from './Icon'

interface LogRowProps {
  icon: IconName
  iconClass: string
  bgClass: string
  primaryText: string
  secondaryText: string
  onDelete: () => void
  isDeleting?: boolean
}

export function LogRow({ icon, iconClass, bgClass, primaryText, secondaryText, onDelete, isDeleting }: LogRowProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border last:border-b-0">
      <div className={`w-[30px] h-[30px] rounded-[9px] ${bgClass} flex items-center justify-center shrink-0`}>
        <Icon name={icon} size={14} className={iconClass} strokeWidth={2.2} />
      </div>
      <span className="flex-1 text-[13.5px] font-semibold text-text">{primaryText}</span>
      <span className="text-[12.5px] text-muted font-medium">{secondaryText}</span>
      <button
        type="button"
        onClick={onDelete}
        disabled={isDeleting}
        className="press w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-rose shrink-0"
        aria-label="Delete entry"
      >
        <Icon name="trash" size={15} />
      </button>
    </div>
  )
}
