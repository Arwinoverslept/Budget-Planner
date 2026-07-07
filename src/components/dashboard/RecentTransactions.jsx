import { Link } from 'react-router-dom'
import { Card, EmptyState, Icon } from '@/components/ui'
import { CategoryBadge } from '@/components/expenses'
import { useExpenseStore } from '@/store'
import { useCurrency } from '@/hooks/useCurrency'
import { formatDateShort, formatTime } from '@/utils'

/**
 * The latest N expenses (across all months), newest first. Links out to the
 * full Expenses page. Expenses are already stored newest-first, so we just
 * take the head of the list.
 */
export default function RecentTransactions({ limit = 6 }) {
  const expenses = useExpenseStore((s) => s.expenses)
  const { format } = useCurrency()
  const recent = expenses.slice(0, limit)

  return (
    <Card
      title="Recent Transactions"
      icon="Receipt"
      action={
        <Link
          to="/expenses"
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-300 hover:underline"
        >
          View all
          <Icon name="ChevronRight" size={15} />
        </Link>
      }
    >
      {recent.length === 0 ? (
        <EmptyState icon="Receipt" title="No transactions yet" description="Your latest expenses will show here." />
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {recent.map((e) => (
            <li key={e.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span className="grid place-items-center w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 shrink-0">
                <Icon name="Receipt" size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm truncate">{e.name}</p>
                <p className="text-xs text-slate-400">
                  {formatDateShort(e.date)} · {formatTime(e.time)}
                </p>
              </div>
              <CategoryBadge categoryId={e.categoryId} showIcon={false} className="hidden sm:inline-flex" />
              <span className="font-semibold text-sm whitespace-nowrap">{format(e.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
