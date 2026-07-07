import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Card, Button, EmptyState, ConfirmDialog } from '@/components/ui'
import { ExpenseFilters, ExpenseTable, ExpenseFormModal, ExportMenu, ImportModal, FavoritesBar, ReceiptModal } from '@/components/expenses'
import { useExpenseStore } from '@/store'
import { applyExpenseFilters, hasActiveFilters, DEFAULT_FILTERS } from '@/utils'
import { DEFAULT_PAGE_SIZE } from '@/constants'

/**
 * Expenses page: log expenses and browse the full transaction history with
 * search, filters, sorting, pagination, and per-row edit/delete.
 */
export default function Expenses() {
  const expenses = useExpenseStore((s) => s.expenses)
  const deleteExpense = useExpenseStore((s) => s.deleteExpense)
  const toggleFavorite = useExpenseStore((s) => s.toggleFavorite)

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [viewingReceipt, setViewingReceipt] = useState(null)

  const filtered = useMemo(() => applyExpenseFilters(expenses, filters), [expenses, filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / DEFAULT_PAGE_SIZE))
  // Reset to page 1 whenever the filters change.
  useEffect(() => setPage(1), [filters])
  // Clamp the page if the list shrank (e.g. after a delete).
  useEffect(() => setPage((p) => Math.min(p, totalPages)), [totalPages])

  const rows = filtered.slice((page - 1) * DEFAULT_PAGE_SIZE, page * DEFAULT_PAGE_SIZE)

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (expense) => {
    setEditing(expense)
    setFormOpen(true)
  }
  const handleDelete = () => {
    deleteExpense(deleting.id)
    toast.success('Expense deleted.')
    setDeleting(null)
  }

  const patchFilters = (patch) => setFilters((f) => ({ ...f, ...patch }))
  const resetFilters = () => setFilters(DEFAULT_FILTERS)

  const noExpensesAtAll = expenses.length === 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Transactions</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {expenses.length} total {expenses.length === 1 ? 'expense' : 'expenses'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" icon="Upload" onClick={() => setImportOpen(true)}>
            Import
          </Button>
          <ExportMenu expenses={filtered} baseName="expenses" title="Expense Report" />
          <Button icon="Plus" onClick={openAdd}>
            Add Expense
          </Button>
        </div>
      </div>

      {noExpensesAtAll ? (
        <Card>
          <EmptyState
            icon="Receipt"
            title="No expenses yet"
            description="Start by logging your first expense. It'll instantly update your budget and dashboard."
            action={
              <Button icon="Plus" onClick={openAdd}>
                Add Expense
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <FavoritesBar />

          <Card>
            <ExpenseFilters filters={filters} onChange={patchFilters} onReset={resetFilters} />
          </Card>

          <Card>
            {filtered.length === 0 ? (
              <EmptyState
                icon="Search"
                title="No matching expenses"
                description="Try adjusting or clearing your filters."
                action={
                  hasActiveFilters(filters) && (
                    <Button variant="outline" icon="X" onClick={resetFilters}>
                      Clear filters
                    </Button>
                  )
                }
              />
            ) : (
              <ExpenseTable
                rows={rows}
                onEdit={openEdit}
                onDelete={setDeleting}
                onToggleFavorite={(e) => toggleFavorite(e.id)}
                onViewReceipt={setViewingReceipt}
                pagination={{
                  page,
                  pageSize: DEFAULT_PAGE_SIZE,
                  total: filtered.length,
                  onPageChange: setPage,
                }}
              />
            )}
          </Card>
        </>
      )}

      {/* Add / Edit modal */}
      <ExpenseFormModal open={formOpen} onClose={() => setFormOpen(false)} expense={editing} />

      {/* CSV import */}
      <ImportModal open={importOpen} onClose={() => setImportOpen(false)} />

      {/* Receipt viewer */}
      <ReceiptModal expense={viewingReceipt} onClose={() => setViewingReceipt(null)} />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete this expense?"
        message={deleting ? `"${deleting.name}" will be permanently removed. This can't be undone.` : ''}
        confirmLabel="Delete"
      />
    </div>
  )
}
