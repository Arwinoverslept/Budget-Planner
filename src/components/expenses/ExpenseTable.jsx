import { Button, Icon } from '@/components/ui'
import { useCurrency } from '@/hooks/useCurrency'
import { formatDateLong, formatTime } from '@/utils'
import { PAYMENT_METHOD_LABELS } from '@/constants'
import CategoryBadge from './CategoryBadge'

/** Small inline indicators next to an expense name: recurring + receipt. */
function NameCell({ e, onViewReceipt }) {
  return (
    <>
      <div className="flex items-center gap-1.5">
        <span className="font-medium text-slate-800 dark:text-slate-100 truncate">{e.name}</span>
        {e.recurring && <Icon name="RefreshCw" size={12} className="text-brand-500 shrink-0" aria-label="Recurring" />}
        {e.receipt && onViewReceipt && (
          <button onClick={() => onViewReceipt(e)} className="text-slate-400 hover:text-brand-600 shrink-0" aria-label="View receipt">
            <Icon name="Paperclip" size={13} />
          </button>
        )}
      </div>
      {e.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1">
          {e.tags.map((t) => (
            <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              #{t}
            </span>
          ))}
        </div>
      )}
      {e.notes && <div className="text-xs text-slate-400 truncate max-w-[220px] mt-0.5">{e.notes}</div>}
    </>
  )
}

/** Row action buttons (favorite / edit / delete). */
function RowActions({ expense, onEdit, onDelete, onToggleFavorite }) {
  return (
    <div className="flex items-center gap-1">
      {onToggleFavorite && (
        <button
          onClick={() => onToggleFavorite(expense)}
          className="grid place-items-center w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label={expense.favorite ? 'Unfavorite' : 'Favorite'}
        >
          <Icon
            name="Star"
            size={16}
            fill={expense.favorite ? 'currentColor' : 'none'}
            className={expense.favorite ? 'text-amber-400' : 'text-slate-400'}
          />
        </button>
      )}
      <button
        onClick={() => onEdit(expense)}
        className="grid place-items-center w-8 h-8 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-label="Edit expense"
      >
        <Icon name="Pencil" size={16} />
      </button>
      <button
        onClick={() => onDelete(expense)}
        className="grid place-items-center w-8 h-8 rounded-lg text-slate-400 hover:text-danger hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-label="Delete expense"
      >
        <Icon name="Trash2" size={16} />
      </button>
    </div>
  )
}

/**
 * Presentational transaction table. Receives the CURRENT page of rows plus
 * pagination props; the parent owns filtering/slicing so this stays reusable
 * (History renders the same table). Responsive: <table> on md+, cards on mobile.
 */
export default function ExpenseTable({
  rows, onEdit, onDelete, onToggleFavorite, onViewReceipt, pagination, readOnly = false,
}) {
  const { format } = useCurrency()
  const { page, pageSize, total, onPageChange } = pagination
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <div>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <th className="py-3 pr-4 font-medium">Date</th>
              <th className="py-3 pr-4 font-medium">Time</th>
              <th className="py-3 pr-4 font-medium">Expense</th>
              <th className="py-3 pr-4 font-medium">Category</th>
              <th className="py-3 pr-4 font-medium">Payment</th>
              <th className="py-3 pr-4 font-medium text-right">Amount</th>
              {!readOnly && <th className="py-3 pl-4 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id} className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="py-3 pr-4 whitespace-nowrap">{formatDateLong(e.date)}</td>
                <td className="py-3 pr-4 whitespace-nowrap text-slate-500 dark:text-slate-400">{formatTime(e.time)}</td>
                <td className="py-3 pr-4 min-w-[180px]">
                  <NameCell e={e} onViewReceipt={onViewReceipt} />
                </td>
                <td className="py-3 pr-4"><CategoryBadge categoryId={e.categoryId} /></td>
                <td className="py-3 pr-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                  {PAYMENT_METHOD_LABELS[e.paymentMethod] ?? e.paymentMethod}
                </td>
                <td className="py-3 pr-4 text-right font-semibold whitespace-nowrap">{format(e.amount)}</td>
                {!readOnly && (
                  <td className="py-3 pl-4">
                    <div className="flex justify-end">
                      <RowActions expense={e} onEdit={onEdit} onDelete={onDelete} onToggleFavorite={onToggleFavorite} />
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {rows.map((e) => (
          <div key={e.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <NameCell e={e} onViewReceipt={onViewReceipt} />
                <div className="text-xs text-slate-400 mt-0.5">{formatDateLong(e.date)} · {formatTime(e.time)}</div>
              </div>
              <div className="font-semibold whitespace-nowrap">{format(e.amount)}</div>
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                <CategoryBadge categoryId={e.categoryId} />
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {PAYMENT_METHOD_LABELS[e.paymentMethod] ?? e.paymentMethod}
                </span>
              </div>
              {!readOnly && <RowActions expense={e} onEdit={onEdit} onDelete={onDelete} onToggleFavorite={onToggleFavorite} />}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination footer */}
      <div className="flex items-center justify-between mt-4 text-sm">
        <span className="text-slate-500 dark:text-slate-400">Showing {from}–{to} of {total}</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" icon="ChevronLeft" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Prev</Button>
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">{page} / {totalPages}</span>
          <Button variant="outline" size="sm" iconRight="ChevronRight" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Next</Button>
        </div>
      </div>
    </div>
  )
}
