/**
 * Export helpers — Excel & PDF. The heavy libraries (xlsx, jspdf) are loaded
 * with dynamic import() only when an export actually runs, so they never
 * touch the initial bundle.
 */
import { formatDateLong, formatTime, formatCurrency } from './format'
import { PAYMENT_METHOD_LABELS } from '@/constants'

/** Turns raw expenses into readable, ordered rows shared by both exporters. */
function toDisplayRows(expenses, getCategoryName) {
  return expenses.map((e) => ({
    Date: formatDateLong(e.date),
    Time: formatTime(e.time),
    Expense: e.name,
    Category: getCategoryName(e.categoryId),
    Amount: e.amount,
    'Payment Method': PAYMENT_METHOD_LABELS[e.paymentMethod] ?? e.paymentMethod,
    Notes: e.notes ?? '',
  }))
}

/** Exports expenses to a downloadable .xlsx file (amounts kept numeric). */
export async function exportToExcel(expenses, { getCategoryName, filename = 'expenses.xlsx', sheetName = 'Expenses' }) {
  const XLSX = await import('xlsx')
  const rows = toDisplayRows(expenses, getCategoryName)
  const ws = XLSX.utils.json_to_sheet(rows)
  ws['!cols'] = [{ wch: 16 }, { wch: 10 }, { wch: 26 }, { wch: 16 }, { wch: 12 }, { wch: 16 }, { wch: 30 }]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  XLSX.writeFile(wb, filename)
}

/** Exports expenses to a downloadable PDF table (amounts formatted as currency). */
export async function exportToPDF(expenses, { getCategoryName, currency, locale, title = 'Expense Report', filename = 'expenses.pdf' }) {
  const { jsPDF } = await import('jspdf')
  const autoTable = (await import('jspdf-autotable')).default

  const doc = new jsPDF()
  doc.setFontSize(14)
  doc.text(title, 14, 16)

  const total = expenses.reduce((sum, e) => sum + e.amount, 0)
  doc.setFontSize(10)
  doc.setTextColor(120)
  doc.text(`${expenses.length} transactions · Total: ${formatCurrency(total, currency, locale)}`, 14, 22)

  autoTable(doc, {
    startY: 27,
    head: [['Date', 'Time', 'Expense', 'Category', 'Payment', 'Amount']],
    body: expenses.map((e) => [
      formatDateLong(e.date),
      formatTime(e.time),
      e.name,
      getCategoryName(e.categoryId),
      PAYMENT_METHOD_LABELS[e.paymentMethod] ?? e.paymentMethod,
      formatCurrency(e.amount, currency, locale),
    ]),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [79, 70, 229] }, // brand-600
    columnStyles: { 5: { halign: 'right' } },
  })

  doc.save(filename)
}
