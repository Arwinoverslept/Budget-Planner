/**
 * CSV import helpers. papaparse is dynamically imported so it stays out of
 * the initial bundle. Parsing is tolerant: headers are matched
 * case-insensitively with common aliases, and each row is validated before
 * it becomes an expense.
 */
import { PAYMENT_METHODS } from '@/constants'
import { todayISO } from './date'

/** Expected columns for the downloadable template. */
export const CSV_HEADERS = ['Date', 'Time', 'Expense', 'Category', 'Amount', 'Payment Method', 'Notes']

/** Header aliases -> canonical field. All compared lower-cased. */
const FIELD_ALIASES = {
  date: 'date',
  time: 'time',
  expense: 'name',
  name: 'name',
  description: 'name',
  category: 'category',
  amount: 'amount',
  price: 'amount',
  cost: 'amount',
  'payment method': 'payment',
  payment: 'payment',
  method: 'payment',
  notes: 'notes',
  note: 'notes',
}

/** Reads a value from a raw row by any header alias for `field`. */
function pick(raw, field) {
  for (const key of Object.keys(raw)) {
    if (FIELD_ALIASES[key.trim().toLowerCase()] === field) return raw[key]
  }
  return undefined
}

/** Normalizes many date inputs to ISO "YYYY-MM-DD"; returns null if invalid. */
function normalizeDate(value) {
  if (!value) return null
  const s = String(value).trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return null
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

/** Normalizes time to "HH:mm"; defaults to "00:00" if missing/invalid. */
function normalizeTime(value) {
  if (!value) return '00:00'
  const s = String(value).trim()
  if (/^\d{1,2}:\d{2}$/.test(s)) return s.padStart(5, '0')
  const d = new Date(`1970-01-01 ${s}`)
  if (Number.isNaN(d.getTime())) return '00:00'
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** Parses a CSV File into an array of raw row objects (keyed by header). */
export async function parseCsvFile(file) {
  const Papa = (await import('papaparse')).default
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => resolve(res.data),
      error: reject,
    })
  })
}

/**
 * Validates + maps raw rows to expense payloads.
 * Categories/payment methods are matched by name (falling back to
 * Miscellaneous / Other) so imports never fail on unknown labels.
 * @returns {{ valid: object[], invalid: {line:number, reason:string}[] }}
 */
export function mapRows(rawRows, categories) {
  const catByName = new Map(categories.map((c) => [c.name.trim().toLowerCase(), c.id]))
  const fallbackCat = categories.find((c) => c.id === 'miscellaneous')?.id ?? categories[0]?.id
  const payByLabel = new Map(PAYMENT_METHODS.map((m) => [m.label.toLowerCase(), m.value]))
  const payByValue = new Set(PAYMENT_METHODS.map((m) => m.value))

  const valid = []
  const invalid = []

  rawRows.forEach((raw, i) => {
    const line = i + 2 // +1 header, +1 to 1-index
    const name = (pick(raw, 'name') ?? '').toString().trim()
    const amount = Number(pick(raw, 'amount'))
    const date = normalizeDate(pick(raw, 'date')) ?? todayISO()

    if (!name) return invalid.push({ line, reason: 'Missing expense name' })
    if (!Number.isFinite(amount) || amount <= 0) return invalid.push({ line, reason: 'Invalid amount' })

    const rawCat = (pick(raw, 'category') ?? '').toString().trim().toLowerCase()
    const rawPay = (pick(raw, 'payment') ?? '').toString().trim().toLowerCase()

    valid.push({
      date,
      time: normalizeTime(pick(raw, 'time')),
      name,
      amount,
      categoryId: catByName.get(rawCat) ?? fallbackCat,
      paymentMethod: payByLabel.get(rawPay) ?? (payByValue.has(rawPay) ? rawPay : 'other'),
      notes: (pick(raw, 'notes') ?? '').toString().trim(),
    })
  })

  return { valid, invalid }
}

/** Builds a CSV template string (headers + one example row). */
export function buildCsvTemplate() {
  const example = ['2026-07-08', '13:30', 'Lunch at Jollibee', 'Food', '350', 'Cash', 'Team lunch']
  return `${CSV_HEADERS.join(',')}\n${example.join(',')}\n`
}

/** Triggers a client-side download of text content. */
export function downloadTextFile(content, filename, type = 'text/csv') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
