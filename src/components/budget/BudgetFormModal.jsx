import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Modal, Button, Input } from '@/components/ui'
import { useBudgetStore } from '@/store'
import { useCurrency } from '@/hooks/useCurrency'
import { monthLabel } from '@/utils'

/**
 * Set / edit the budget for a given month.
 *
 * Same modal handles both cases (the store's setBudget upserts), satisfying
 * "set a budget" and "edit anytime". On save it persists, toasts, and closes;
 * because BudgetCard/Dashboard read the store, they recalc immediately.
 */
export default function BudgetFormModal({ open, onClose, monthKey }) {
  const setBudget = useBudgetStore((s) => s.setBudget)
  const currentAmount = useBudgetStore((s) => s.budgets[monthKey])
  const isEditing = currentAmount != null
  const { currency } = useCurrency()

  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

  // Seed the field whenever the modal opens for a (possibly different) month.
  useEffect(() => {
    if (open) {
      setAmount(currentAmount != null ? String(currentAmount) : '')
      setError('')
    }
  }, [open, currentAmount, monthKey])

  const handleSubmit = (e) => {
    e.preventDefault()
    const value = Number(amount)
    if (!amount.trim() || Number.isNaN(value)) return setError('Please enter a valid amount.')
    if (value <= 0) return setError('Budget must be greater than zero.')

    setBudget(monthKey, value)
    toast.success(`Budget for ${monthLabel(monthKey)} ${isEditing ? 'updated' : 'set'}.`)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Monthly Budget' : 'Set Monthly Budget'}
      description={monthLabel(monthKey)}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={`Budget amount (${currency})`}
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          placeholder="0.00"
          icon="CircleDollarSign"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value)
            if (error) setError('')
          }}
          error={error}
          autoFocus
          required
        />
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" icon="Check">
            {isEditing ? 'Update Budget' : 'Set Budget'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
