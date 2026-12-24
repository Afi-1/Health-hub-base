// Soft background class -> vivid gradient tile + glow (literal strings so Tailwind/CSS keep them).
export const ACCENTS: Record<string, { grad: string; glow: string; color: string }> = {
  'bg-primary-soft': { grad: 'bg-grad-primary', glow: 'glow-primary', color: 'var(--color-primary)' },
  'bg-balance-soft': { grad: 'bg-grad-balance', glow: 'glow-balance', color: 'var(--color-balance)' },
  'bg-lavender-soft': { grad: 'bg-grad-lavender', glow: 'glow-lavender', color: 'var(--color-lavender)' },
  'bg-success-soft': { grad: 'bg-grad-success', glow: 'glow-success', color: 'var(--color-success)' },
  'bg-warning-soft': { grad: 'bg-grad-warning', glow: 'glow-warning', color: 'var(--color-warning)' },
  'bg-rose-soft': { grad: 'bg-grad-rose', glow: 'glow-rose', color: 'var(--color-rose)' },
  'bg-teal-soft': { grad: 'bg-grad-teal', glow: 'glow-teal', color: 'var(--color-teal)' },
}
