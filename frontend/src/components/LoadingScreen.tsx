import { Logo } from './Logo'

export function LoadingScreen() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center gap-6 bg-bg animate-fade-in">
      <div className="animate-float">
        <Logo size={52} />
      </div>
      <div className="w-8 h-8 rounded-full border-[3px] border-track border-t-primary animate-spin" />
    </div>
  )
}

export function Spinner({ className = '' }: { className?: string }) {
  return <span className={`inline-block w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin ${className}`} />
}
