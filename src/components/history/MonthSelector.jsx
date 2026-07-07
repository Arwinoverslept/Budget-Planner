import { Icon } from '@/components/ui'
import { monthLabel, shiftMonthKey, monthKeyOf } from '@/utils'
import { cn } from '@/utils'

/**
 * Month browser control: prev/next arrows around the current month label,
 * plus a quick-jump dropdown of months that have data. "Next" is disabled
 * past the real current month (no browsing the future).
 */
export default function MonthSelector({ value, onChange, months = [] }) {
  const currentMonth = monthKeyOf()
  const canGoNext = value < currentMonth

  // Ensure the selected + current months are always jump options.
  const options = Array.from(new Set([currentMonth, value, ...months])).sort((a, b) => b.localeCompare(a))

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(shiftMonthKey(value, -1))}
        className="grid place-items-center w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-label="Previous month"
      >
        <Icon name="ChevronLeft" size={18} />
      </button>

      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none h-9 pl-3 pr-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
        >
          {options.map((m) => (
            <option key={m} value={m}>
              {monthLabel(m)}
              {m === currentMonth ? ' (current)' : ''}
            </option>
          ))}
        </select>
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <Icon name="ChevronDown" size={16} />
        </span>
      </div>

      <button
        onClick={() => canGoNext && onChange(shiftMonthKey(value, 1))}
        disabled={!canGoNext}
        className={cn(
          'grid place-items-center w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700',
          canGoNext ? 'hover:bg-slate-100 dark:hover:bg-slate-800' : 'opacity-40 cursor-not-allowed',
        )}
        aria-label="Next month"
      >
        <Icon name="ChevronRight" size={18} />
      </button>
    </div>
  )
}
