import type { ReactNode } from 'react'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-[380px]">
        <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center mb-8">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
        </div>
        <h1 className="text-[22px] font-bold text-text mb-1.5">{title}</h1>
        <p className="text-[14px] text-muted mb-8">{subtitle}</p>
        {children}
      </div>
    </div>
  )
}
