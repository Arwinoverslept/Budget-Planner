import { Modal } from '@/components/ui'
import { formatDateLong } from '@/utils'

/** Shows an expense's receipt image in a modal. `expense` is null when closed. */
export default function ReceiptModal({ expense, onClose }) {
  return (
    <Modal
      open={!!expense}
      onClose={onClose}
      title={expense ? `Receipt · ${expense.name}` : 'Receipt'}
      description={expense ? formatDateLong(expense.date) : undefined}
      size="md"
    >
      {expense?.receipt && (
        <img src={expense.receipt} alt={`Receipt for ${expense.name}`} className="w-full rounded-xl border border-slate-200 dark:border-slate-800" />
      )}
    </Modal>
  )
}
