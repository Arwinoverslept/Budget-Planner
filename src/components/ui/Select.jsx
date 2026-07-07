import { forwardRef, useId } from 'react'
import { cn } from '@/utils'
import Icon from './Icon'

/**
 * Native <select> styled to match our inputs (native = accessible + mobile
 * friendly out of the box). Accepts either an `options` array of
 * { value, label } or raw <option> children.
 */
const Select = forwardRef(function Select(
  { label, hint, error, options, placeholder, className, id, required, children, ...props },
  ref,
) {
  const autoId = useId()
  const selectId = id || autoId

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'w-full h-10 pl-3 pr-9 rounded-xl border bg-white dark:bg-slate-900 text-sm appearance-none',
            'text-slate-800 dark:text-slate-100',
            'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500',
            'disabled:opacity-60 disabled:cursor-not-allowed transition-colors',
            error ? 'border-danger focus:ring-danger' : 'border-slate-300 dark:border-slate-700',
            className,
          )}
          aria-invalid={!!error}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options
            ? options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))
            : children}
        </select>
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <Icon name="ChevronDown" size={18} />
        </span>
      </div>
      {error ? (
        <p className="mt-1 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  )
})

export default Select
