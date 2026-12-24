import type { ReactNode } from 'react'
import { ACCENTS } from '@/lib/accents'
import type { IconName } from '@/lib/icons'
import { Icon } from './Icon'

interface StatTileProps {
  label: string
  value: ReactNode
  sub?: ReactNode
  icon: IconName
  textClass: string
  bgClass: string
}

export function StatTile({ label, value, sub, icon, textClass, bgClass }: StatTileProps) {
  const accent = ACCENTS[bgClass]
  return (
    <div className="bg-card border border-border rounded-[20px] shadow-card p-4 flex items-center gap-3.5 min-w-0">
      <div className={`w-11 h-11 rounded-[14px] ${accent ? `${accent.grad} ${accent.glow}` : bgClass} flex items-center justify-center shrink-0`}>
        <Icon name={icon} size={20} className={accent ? 'text-white' : textClass} strokeWidth={2.3} />
      </div>
      <div className="min-w-0">
        <div className="text-[12px] font-semibold text-muted truncate">{label}</div>
        <div className="text-[20px] font-extrabold text-text leading-tight truncate">{value}</div>
        {sub ? <div className="text-[11.5px] text-muted font-medium truncate">{sub}</div> : null}
      </div>
    </div>
  )
}
