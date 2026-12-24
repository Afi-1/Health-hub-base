import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  as?: 'div' | 'button' | 'section'
}

export function Card({ children, className = '', onClick, as = 'div' }: CardProps) {
  const base = 'bg-card rounded-[20px] shadow-card border border-border text-left'
  if (as === 'button' || onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`press w-full cursor-pointer hover:-translate-y-0.5 hover:shadow-card-lg ${base} ${className}`}
      >
        {children}
      </button>
    )
  }
  const Tag = as
  return <Tag className={`${base} ${className}`}>{children}</Tag>
}
