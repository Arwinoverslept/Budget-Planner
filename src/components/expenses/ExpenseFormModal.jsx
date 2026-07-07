import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Modal, Button, Input, Select, Textarea, TagInput, Icon } from '@/components/ui'
import { useExpenseStore, useCategoryStore } from '@/store'
import { useCurrency } from '@/hooks/useCurrency'
import { todayISO, nowTime, fileToCompressedDataURL } from '@/utils'
import { PAYMENT_METHODS } from '@/constants'

const RECURRENCE_OPTIONS = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

/** Blank form seeded with sensible defaults (today, now, first category, cash). */
function blankForm(categories) {
  return {
    date: todayISO(),
    time: nowTime(),
    name: '',
    categoryId: categories[0]?.id ?? '',
    amount: '',
    paymentMethod: 'cash',
    notes: '',
    recurrence: 'none',
    tags: [],
    receipt: '',
  }
}

/**
 * Add / edit an expense. One modal serves both flows:
 * - No `expense` prop  -> create (store.addExpense)
 * - `expense` provided -> edit   (store.updateExpense)
 *
 * Supports the "extras": recurrence, tags, and a receipt image. On save it
 * persists, toasts, and closes; subscribers (budget/dashboard) recompute.
 */
export default function ExpenseFormModal({ open, onClose, expense = null }) {
  const categories = useCategoryStore((s) => s.categories)
  const addExpense = useExpenseStore((s) => s.addExpense)
  const updateExpense = useExpenseStore((s) => s.updateExpense)
  const { currency } = useCurrency()
  const isEditing = !!expense
  const receiptRef = useRef(null)

  const [form, setForm] = useState(() => blankForm(categories))
  const [errors, setErrors] = useState({})

  // Seed the form each time it opens (edit -> existing values, add -> blanks).
  useEffect(() => {
    if (!open) return
    if (expense) {
      setForm({
        date: expense.date,
        time: expense.time,
        name: expense.name,
        categoryId: expense.categoryId,
        amount: String(expense.amount),
        paymentMethod: expense.paymentMethod,
        notes: expense.notes ?? '',
        recurrence: expense.recurrence ?? 'none',
        tags: expense.tags ?? [],
        receipt: expense.receipt ?? '',
      })
    } else {
      setForm(blankForm(categories))
    }
    setErrors({})
  }, [open, expense]) // eslint-disable-line react-hooks/exhaustive-deps

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleReceipt = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await fileToCompressedDataURL(file)
      setForm((f) => ({ ...f, receipt: dataUrl }))
    } catch {
      toast.error('Could not read that image.')
    } finally {
      if (receiptRef.current) receiptRef.current.value = ''
    }
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Name is required.'
    const amount = Number(form.amount)
    if (!form.amount.toString().trim() || Number.isNaN(amount)) next.amount = 'Enter a valid amount.'
    else if (amount <= 0) next.amount = 'Amount must be greater than zero.'
    if (!form.categoryId) next.categoryId = 'Choose a category.'
    if (!form.date) next.date = 'Date is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      date: form.date,
      time: form.time,
      name: form.name.trim(),
      categoryId: form.categoryId,
      amount: Number(form.amount),
      paymentMethod: form.paymentMethod,
      notes: form.notes.trim(),
      recurrence: form.recurrence,
      recurring: form.recurrence !== 'none',
      tags: form.tags,
      receipt: form.receipt,
    }

    if (isEditing) {
      updateExpense(expense.id, payload)
      toast.success('Expense updated.')
    } else {
      addExpense(payload)
      toast.success('Expense added.')
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Expense' : 'Add Expense'}
      description={isEditing ? 'Update the details below.' : 'Log a new expense.'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Expense name"
          placeholder="e.g. Lunch at Jollibee"
          icon="Receipt"
          value={form.name}
          onChange={setField('name')}
          error={errors.name}
          autoFocus
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label={`Amount (${currency})`}
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            placeholder="0.00"
            icon="CircleDollarSign"
            value={form.amount}
            onChange={setField('amount')}
            error={errors.amount}
            required
          />
          <Select
            label="Category"
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            value={form.categoryId}
            onChange={setField('categoryId')}
            error={errors.categoryId}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input label="Date" type="date" value={form.date} onChange={setField('date')} error={errors.date} required />
          <Input label="Time" type="time" value={form.time} onChange={setField('time')} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Payment method"
            options={PAYMENT_METHODS.map((m) => ({ value: m.value, label: m.label }))}
            value={form.paymentMethod}
            onChange={setField('paymentMethod')}
          />
          <Select
            label="Repeat"
            options={RECURRENCE_OPTIONS}
            value={form.recurrence}
            onChange={setField('recurrence')}
            hint={form.recurrence !== 'none' ? 'Auto-added going forward' : undefined}
          />
        </div>

        <TagInput
          label="Tags"
          value={form.tags}
          onChange={(tags) => setForm((f) => ({ ...f, tags }))}
        />

        <Textarea label="Notes" placeholder="Optional details…" value={form.notes} onChange={setField('notes')} hint="Optional" />

        {/* Receipt image */}
        <div>
          <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Receipt</label>
          <input ref={receiptRef} type="file" accept="image/*" onChange={handleReceipt} className="hidden" id="receipt-input" />
          {form.receipt ? (
            <div className="flex items-center gap-3">
              <img src={form.receipt} alt="Receipt" className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
              <Button type="button" variant="ghost" size="sm" icon="Trash2" onClick={() => setForm((f) => ({ ...f, receipt: '' }))}>
                Remove
              </Button>
            </div>
          ) : (
            <label
              htmlFor="receipt-input"
              className="flex items-center gap-2 h-10 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer text-sm text-slate-500 hover:border-brand-500"
            >
              <Icon name="Upload" size={16} />
              Attach an image
            </label>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" icon="Check">
            {isEditing ? 'Save Changes' : 'Add Expense'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
