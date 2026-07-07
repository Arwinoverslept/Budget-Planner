import { forwardRef, useId } from 'react'
import { cn } from '@/utils'

/** Multi-line text field (expense notes) — mirrors Input's label/error API. */
const Textarea = forwardRef(function Textarea(
  { label, hint, error, className, id, rows = 3, required, ...props },
  ref,
) {
  const autoId = useId()
  const areaId = id || autoId

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={areaId} className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={areaId}
        rows={rows}
        className={cn(
          'w-full rounded-xl border bg-white dark:bg-slate-900 text-sm px-3 py-2 resize-y',
          'text-slate-800 dark:text-slate-100 placeholder:text-slate-400',
          'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500',
          'disabled:opacity-60 transition-colors',
          error ? 'border-danger focus:ring-danger' : 'border-slate-300 dark:border-slate-700',
          className,
        )}
        aria-invalid={!!error}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  )
})

export default Textarea
