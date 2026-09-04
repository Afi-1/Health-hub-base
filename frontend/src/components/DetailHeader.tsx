import { useNavigate } from 'react-router-dom'
import { Icon } from './Icon'

interface DetailHeaderProps {
  title: string
  backTo?: string
}

export function DetailHeader({ title, backTo }: DetailHeaderProps) {
  const navigate = useNavigate()
  return (
    <div className="flex items-center gap-3.5 px-5 pt-5 pb-1">
      <button
        type="button"
        onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
        className="press w-[38px] h-[38px] rounded-xl bg-card shadow-card flex items-center justify-center shrink-0"
        aria-label="Back"
      >
        <Icon name="back" size={18} className="text-text" />
      </button>
      <span className="text-[17px] font-bold text-text">{title}</span>
    </div>
  )
}
