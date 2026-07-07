import { Icon } from '@/components/ui'
import { cn } from '@/utils'

/**
 * Compact metric card: icon chip + label + big value + optional sub-line.
 * `accent` tints the icon chip; `valueClass` lets callers color the value
 * (e.g. red for "over budget"). Reused across the whole dashboard grid.
 */
const ACCENTS = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300',
  success: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  warning: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
  danger: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
  slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
}

export default function StatCard({ icon, label, value, sub, accent = 'brand', valueClass }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-card p-4 transition-shadow hover:shadow-card-hover">
      <div className="flex items-center gap-2 mb-3">
        <span className={cn('grid place-items-center w-8 h-8 rounded-lg shrink-0', ACCENTS[accent])}>
          <Icon name={icon} size={17} />
        </span>
        <span className="text-sm text-slate-500 dark:text-slate-400 truncate">{label}</span>
      </div>
      <p className={cn('text-xl md:text-2xl font-bold truncate', valueClass)}>{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5 truncate">{sub}</p>}
    </div>
  )
}
