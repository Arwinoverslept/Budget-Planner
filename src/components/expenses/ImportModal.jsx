import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Modal, Button, Icon } from '@/components/ui'
import { useCategoryStore, useExpenseStore } from '@/store'
import { parseCsvFile, mapRows, buildCsvTemplate, downloadTextFile, CSV_HEADERS } from '@/utils'

/**
 * CSV import: pick a file, validate + map rows, preview the result, confirm.
 * Unknown categories/payment methods fall back gracefully, and invalid rows
 * are reported (not silently dropped).
 */
export default function ImportModal({ open, onClose }) {
  const categories = useCategoryStore((s) => s.categories)
  const bulkAdd = useExpenseStore((s) => s.bulkAdd)
  const fileRef = useRef(null)

  const [fileName, setFileName] = useState('')
  const [parsing, setParsing] = useState(false)
  const [result, setResult] = useState(null) // { valid, invalid }

  const reset = () => {
    setFileName('')
    setResult(null)
    setParsing(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setParsing(true)
    try {
      const rows = await parseCsvFile(file)
      setResult(mapRows(rows, categories))
    } catch (err) {
      console.error(err)
      toast.error('Could not read that CSV file.')
      reset()
    } finally {
      setParsing(false)
    }
  }

  const handleImport = () => {
    if (!result?.valid.length) return
    bulkAdd(result.valid)
    toast.success(`Imported ${result.valid.length} ${result.valid.length === 1 ? 'expense' : 'expenses'}.`)
    handleClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title="Import from CSV" description="Add expenses in bulk from a spreadsheet." size="md">
      <div className="space-y-4">
        {/* Expected columns + template */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 text-sm">
          <p className="text-slate-600 dark:text-slate-300 mb-2">
            Expected columns: <span className="font-medium">{CSV_HEADERS.join(', ')}</span>
          </p>
          <button
            onClick={() => downloadTextFile(buildCsvTemplate(), 'expense-template.csv')}
            className="inline-flex items-center gap-1.5 text-brand-600 dark:text-brand-300 hover:underline font-medium"
          >
            <Icon name="Download" size={15} />
            Download template
          </button>
        </div>

        {/* File picker */}
        <div>
          <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" id="csv-input" />
          <label
            htmlFor="csv-input"
            className="flex items-center justify-center gap-2 h-24 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:border-brand-500 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
          >
            <Icon name="Upload" size={18} className="text-slate-400" />
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {fileName || 'Click to choose a CSV file'}
            </span>
          </label>
        </div>

        {parsing && <p className="text-sm text-slate-500">Reading file…</p>}

        {/* Preview */}
        {result && (
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="flex-1 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 p-3 text-center">
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{result.valid.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">ready to import</p>
              </div>
              <div className="flex-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-3 text-center">
                <p className="text-2xl font-bold text-slate-500 dark:text-slate-400">{result.invalid.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">skipped</p>
              </div>
            </div>

            {result.invalid.length > 0 && (
              <div className="text-xs text-slate-500 dark:text-slate-400 max-h-24 overflow-y-auto">
                {result.invalid.slice(0, 5).map((r) => (
                  <p key={r.line}>• Row {r.line}: {r.reason}</p>
                ))}
                {result.invalid.length > 5 && <p>…and {result.invalid.length - 5} more</p>}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button icon="Check" onClick={handleImport} disabled={!result?.valid.length}>
            Import{result?.valid.length ? ` ${result.valid.length}` : ''}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
