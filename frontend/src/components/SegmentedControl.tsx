interface Option<T extends string> {
  value: T
  label: string
}

interface SegmentedControlProps<T extends string> {
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
  ariaLabel?: string
}

export function SegmentedControl<T extends string>({ options, value, onChange, className = '', ariaLabel }: SegmentedControlProps<T>) {
  return (
    <div role="tablist" aria-label={ariaLabel} className={`inline-flex bg-subtle rounded-xl p-1 gap-1 overflow-x-auto no-scrollbar max-w-full ${className}`}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`press px-3.5 py-2 rounded-lg text-[13px] font-bold whitespace-nowrap cursor-pointer ${
              active ? 'bg-card text-text shadow-card' : 'text-muted hover:text-text'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
