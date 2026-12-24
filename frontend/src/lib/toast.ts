// Tiny global toast store: call `toast.success('Saved')` from anywhere (components,
// mutation callbacks, the QueryClient). <Toaster /> renders whatever is in the store.

export type ToastKind = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  kind: ToastKind
  message: string
}

type Listener = (toasts: Toast[]) => void

let toasts: Toast[] = []
let nextId = 1
const listeners = new Set<Listener>()
const DURATION_MS = { success: 2800, info: 3500, error: 5000 }

function emit() {
  listeners.forEach((l) => l(toasts))
}

export function dismissToast(id: number) {
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

function push(kind: ToastKind, message: string) {
  // Collapse identical messages fired in quick succession.
  if (toasts.some((t) => t.message === message && t.kind === kind)) return
  const id = nextId++
  toasts = [...toasts.slice(-3), { id, kind, message }]
  emit()
  setTimeout(() => dismissToast(id), DURATION_MS[kind])
}

export const toast = {
  success: (message: string) => push('success', message),
  error: (message: string) => push('error', message),
  info: (message: string) => push('info', message),
}

export function subscribeToasts(listener: Listener): () => void {
  listeners.add(listener)
  listener(toasts)
  return () => listeners.delete(listener)
}
