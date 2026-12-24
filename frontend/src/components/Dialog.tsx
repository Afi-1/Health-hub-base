import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button'
import { Icon } from './Icon'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
}

const WIDTHS = { sm: 'sm:max-w-[400px]', md: 'sm:max-w-[520px]', lg: 'sm:max-w-[680px]' }

/** Bottom sheet on phones, centred modal on larger screens. Esc and backdrop close it. */
export function Dialog({ open, onClose, title, description, children, footer, size = 'md' }: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full ${WIDTHS[size]} max-h-[90dvh] overflow-y-auto bg-elevated border border-border rounded-t-[26px] sm:rounded-[24px] shadow-float animate-toast-in focus:outline-none`}
      >
        <div className="sticky top-0 bg-elevated/95 backdrop-blur px-5 sm:px-6 pt-5 pb-3 flex items-start gap-3 z-10">
          <div className="flex-1 min-w-0">
            <h2 className="text-[17px] font-extrabold text-text">{title}</h2>
            {description ? <div className="text-[13px] text-muted mt-1">{description}</div> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="press w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-text hover:bg-subtle cursor-pointer"
            aria-label="Close"
          >
            <Icon name="x" size={16} />
          </button>
        </div>
        {children ? <div className="px-5 sm:px-6 pb-5">{children}</div> : null}
        {footer ? (
          <div className="sticky bottom-0 bg-elevated/95 backdrop-blur px-5 sm:px-6 py-4 border-t border-border flex gap-2.5 justify-end pb-[calc(env(safe-area-inset-bottom,0px)+16px)] sm:pb-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}

interface ConfirmDialogProps {
  open: boolean
  title: string
  description?: ReactNode
  confirmLabel?: string
  danger?: boolean
  loading?: boolean
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', danger, loading, onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} size="sm" loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  )
}
