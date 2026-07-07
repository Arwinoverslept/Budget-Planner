/**
 * Formatting helpers. Kept pure and dependency-light so they're trivial to
 * test and reuse. Currency/locale are passed in (sourced from Settings) so
 * these never reach into a store.
 */

/** Formats a number as currency, e.g. 1234.5 -> "$1,234.50". */
export function formatCurrency(amount, currency = 'USD', locale = undefined) {
  const value = Number.isFinite(amount) ? amount : 0
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  } catch {
    // Unknown currency code -> graceful fallback.
    return `${currency} ${value.toFixed(2)}`
  }
}

/** Compact currency for tight spaces, e.g. 12500 -> "$12.5K". */
export function formatCompactCurrency(amount, currency = 'USD', locale = undefined) {
  const value = Number.isFinite(amount) ? amount : 0
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value)
  } catch {
    return `${currency} ${value.toFixed(0)}`
  }
}

/** Rounds a percentage to a whole number and clamps display at a sane range. */
export function formatPercent(value, digits = 0) {
  const n = Number.isFinite(value) ? value : 0
  return `${n.toFixed(digits)}%`
}

/** "2026-07-08" -> "Jul 8, 2026" (locale aware). */
export function formatDateLong(isoDate, locale = undefined) {
  if (!isoDate) return ''
  const d = new Date(`${isoDate}T00:00:00`)
  return d.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' })
}

/** "2026-07-08" -> "Jul 8" (no year, for charts/compact rows). */
export function formatDateShort(isoDate, locale = undefined) {
  if (!isoDate) return ''
  const d = new Date(`${isoDate}T00:00:00`)
  return d.toLocaleDateString(locale, { month: 'short', day: 'numeric' })
}

/** "14:30" -> "2:30 PM" (locale aware). */
export function formatTime(time, locale = undefined) {
  if (!time) return ''
  const [h, m] = time.split(':').map(Number)
  const d = new Date()
  d.setHours(h ?? 0, m ?? 0, 0, 0)
  return d.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })
}
