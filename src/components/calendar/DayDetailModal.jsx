import { Modal, Icon } from '@/components/ui'
import { CategoryBadge } from '@/components/expenses'
import { PAYMENT_METHOD_LABELS } from '@/constants'

/**
 * Read-only list of a single day's expenses, opened from the calendar.
 * Formatting helpers are passed in to avoid re-importing hooks here.
 */
export default function DayDetailModal({ open, onClose, date, expenses, format, formatDateLong, formatTime, onViewReceipt }) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={date ? formatDateLong(date) : 'Day'}
      description={`${expenses.length} ${expenses.length === 1 ? 'transaction' : 'transactions'} · ${format(total)}`}
      size="md"
    >
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {expenses.map((e) => (
          <li key={e.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-sm truncate">{e.name}</span>
                {e.receipt && onViewReceipt && (
                  <button onClick={() => onViewReceipt(e)} className="text-slate-400 hover:text-brand-600" aria-label="View receipt">
                    <Icon name="Paperclip" size={13} />
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {formatTime(e.time)} · {PAYMENT_METHOD_LABELS[e.paymentMethod] ?? e.paymentMethod}
              </p>
            </div>
            <CategoryBadge categoryId={e.categoryId} showIcon={false} />
            <span className="font-semibold text-sm whitespace-nowrap">{format(e.amount)}</span>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
