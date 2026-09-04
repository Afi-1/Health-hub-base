interface ToggleProps {
  checked: boolean
  onChange: (next: boolean) => void
  label?: string
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative w-[42px] h-[25px] rounded-full shrink-0 transition-colors duration-150"
      style={{ background: checked ? '#4F7DF3' : '#DDE2EC' }}
    >
      <span
        className="absolute top-[2.5px] w-5 h-5 rounded-full bg-white shadow-md transition-[left] duration-150"
        style={{ left: checked ? 19 : 2.5 }}
      />
    </button>
  )
}
