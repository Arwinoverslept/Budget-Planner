import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button, Icon } from '@/components/ui'
import { useCategoryStore } from '@/store'
import { useCurrency } from '@/hooks/useCurrency'
import { exportToExcel, exportToPDF } from '@/utils'

/**
 * Export dropdown for a given list of expenses (typically the current view).
 * Runs the dynamically-imported exporters with a loading state + toasts.
 */
export default function ExportMenu({ expenses, title = 'Expense Report', baseName = 'expenses' }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const ref = useRef(null)

  const getCategoryById = useCategoryStore((s) => s.getCategoryById)
  const { currency, locale } = useCurrency()
  const getCategoryName = (id) => getCategoryById(id).name

  // Close on outside click.
  useEffect(() => {
    if (!open) return
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  const run = async (kind) => {
    if (!expenses.length) {
      toast.error('Nothing to export.')
      return
    }
    setOpen(false)
    setBusy(true)
    try {
      if (kind === 'excel') {
        await exportToExcel(expenses, { getCategoryName, filename: `${baseName}.xlsx` })
      } else {
        await exportToPDF(expenses, { getCategoryName, currency, locale, title, filename: `${baseName}.pdf` })
      }
      toast.success(`Exported ${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}.`)
    } catch (err) {
      console.error(err)
      toast.error('Export failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative" ref={ref}>
      <Button variant="outline" icon="Download" iconRight="ChevronDown" loading={busy} onClick={() => setOpen((o) => !o)}>
        Export
      </Button>
      {open && (
        <div className="absolute right-0 mt-2 w-44 z-20 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg p-1">
          <button
            onClick={() => run('excel')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Icon name="FileText" size={16} className="text-emerald-600" />
            Excel (.xlsx)
          </button>
          <button
            onClick={() => run('pdf')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Icon name="FileText" size={16} className="text-red-600" />
            PDF (.pdf)
          </button>
        </div>
      )}
    </div>
  )
}
