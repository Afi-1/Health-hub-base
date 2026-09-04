import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  as?: 'div' | 'button'
}

export function Card({ children, className = '', onClick, as = 'div' }: CardProps) {
  const base = 'bg-card rounded-[20px] shadow-card text-left'
  if (as === 'button' || onClick) {
    return (
      <button type="button" onClick={onClick} className={`press w-full ${base} ${className}`}>
        {children}
      </button>
    )
  }
  return <div className={`${base} ${className}`}>{children}</div>
}
