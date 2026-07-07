import { forwardRef, useId } from 'react'
import { cn } from '@/utils'
import Icon from './Icon'

/**
 * Text input with optional label, leading icon, hint, and error message.
 * Uses a generated id so the <label> is correctly associated for a11y.
 */
const Input = forwardRef(function Input(
  { label, hint, error, icon, className, id, required, ...props },
  ref,
) {
  const autoId = useId()
  const inputId = id || autoId

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            <Icon name={icon} size={18} />
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'w-full h-10 rounded-xl border bg-white dark:bg-slate-900 text-sm',
            'text-slate-800 dark:text-slate-100 placeholder:text-slate-400',
            'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500',
            'disabled:opacity-60 disabled:cursor-not-allowed transition-colors',
            icon ? 'pl-10 pr-3' : 'px-3',
            error
              ? 'border-danger focus:ring-danger focus:border-danger'
              : 'border-slate-300 dark:border-slate-700',
            className,
          )}
          aria-invalid={!!error}
          {...props}
        />
      </div>
      {error ? (
        <p className="mt-1 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  )
})

export default Input
