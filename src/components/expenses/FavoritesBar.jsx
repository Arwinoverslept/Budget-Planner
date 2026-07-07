import { useMemo } from 'react'
import { toast } from 'sonner'
import { Icon } from '@/components/ui'
import { useExpenseStore } from '@/store'
import { useCurrency } from '@/hooks/useCurrency'
import { todayISO, nowTime } from '@/utils'

/**
 * Quick-add bar of favorited expenses. Clicking a chip re-logs that expense
 * for today/now (a fresh, non-favorite, non-recurring copy) — one-tap entry
 * for things you buy often. Hidden when there are no favorites.
 */
export default function FavoritesBar() {
  // Select the stable array ref, then derive — a filtering selector would
  // return a new array each render and trip Zustand's snapshot loop guard.
  const expenses = useExpenseStore((s) => s.expenses)
  const addExpense = useExpenseStore((s) => s.addExpense)
  const { format } = useCurrency()

  // Favorites, de-duplicated by name so repeated logs show once.
  const unique = useMemo(() => {
    const out = []
    const seen = new Set()
    for (const e of expenses) {
      if (e.favorite && !seen.has(e.name)) {
        seen.add(e.name)
        out.push(e)
      }
    }
    return out
  }, [expenses])

  if (unique.length === 0) return null

  const quickAdd = (fav) => {
    addExpense({
      date: todayISO(),
      time: nowTime(),
      name: fav.name,
      categoryId: fav.categoryId,
      amount: fav.amount,
      paymentMethod: fav.paymentMethod,
      notes: fav.notes,
      tags: fav.tags ?? [],
    })
    toast.success(`Added "${fav.name}".`)
  }

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      <span className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 shrink-0">
        <Icon name="Star" size={15} className="text-amber-400" fill="currentColor" />
        Quick add
      </span>
      {unique.map((fav) => (
        <button
          key={fav.id}
          onClick={() => quickAdd(fav)}
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border border-slate-200 dark:border-slate-700 hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-colors"
        >
          <Icon name="Plus" size={14} />
          {fav.name}
          <span className="text-slate-400">·</span>
          <span className="text-slate-500 dark:text-slate-400">{format(fav.amount)}</span>
        </button>
      ))}
    </div>
  )
}
