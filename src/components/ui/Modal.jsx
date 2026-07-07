import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/utils'
import Icon from './Icon'

const SIZES = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

/**
 * Accessible modal dialog rendered through a portal.
 *
 * Behaviour:
 * - Closes on Escape and on backdrop click (backdrop close is opt-out).
 * - Locks body scroll while open.
 * - Fade + scale enter animation via a mounted "show" flag.
 * - role="dialog" + aria-modal for assistive tech.
 */
export default function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  closeOnBackdrop = true,
  children,
  footer,
}) {
  const [show, setShow] = useState(false)

  // Trigger the enter transition on the frame after mount.
  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => setShow(true))
      return () => cancelAnimationFrame(raf)
    }
    setShow(false)
  }, [open])

  // Escape to close + lock body scroll while open.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div
        className={cn(
          'absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-200',
          show ? 'opacity-100' : 'opacity-0',
        )}
        onClick={() => closeOnBackdrop && onClose?.()}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'relative w-full bg-white dark:bg-slate-900 shadow-xl',
          'rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-slate-800',
          'max-h-[90vh] flex flex-col transition-all duration-200',
          SIZES[size],
          show ? 'opacity-100 translate-y-0 sm:scale-100' : 'opacity-0 translate-y-4 sm:scale-95',
        )}
      >
        {(title || description) && (
          <div className="flex items-start gap-3 px-6 pt-5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="min-w-0 flex-1">
              {title && <h2 className="text-lg font-semibold">{title}</h2>}
              {description && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="grid place-items-center w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              aria-label="Close dialog"
            >
              <Icon name="X" size={18} />
            </button>
          </div>
        )}

        <div className="px-6 py-4 overflow-y-auto">{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
