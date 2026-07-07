import { cn } from '@/utils'

/**
 * Animated horizontal progress bar used for budget usage.
 *
 * - `value` is a percentage (0–100+). The visible fill clamps at 100% so the
 *   track never overflows, while `severity` recolors it (green→amber→red).
 * - Over-budget gets a subtle striped treatment to read as "past the limit".
 */
const FILL = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  brand: 'bg-brand-600',
}

export default function ProgressBar({ value = 0, severity = 'brand', className, overBudget = false }) {
  const width = Math.min(100, Math.max(0, value))
  return (
    <div className={cn('h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden', className)}>
      <div
        className={cn('h-full rounded-full transition-[width] duration-500 ease-out', FILL[severity])}
        style={{
          width: `${width}%`,
          backgroundImage: overBudget
            ? 'repeating-linear-gradient(45deg, transparent, transparent 6px, rgba(255,255,255,0.25) 6px, rgba(255,255,255,0.25) 12px)'
            : undefined,
        }}
      />
    </div>
  )
}
