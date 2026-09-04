export function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="w-9 h-9 rounded-full border-[3px] border-[#EEF1F7] border-t-primary animate-spin" />
    </div>
  )
}

export function Spinner({ className = '' }: { className?: string }) {
  return <div className={`w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin ${className}`} />
}
