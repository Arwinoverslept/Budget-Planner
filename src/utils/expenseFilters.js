/**
 * Pure filtering + sorting for the transaction history.
 * Kept out of the component so it's testable and reusable (History reuses it).
 */

export const DEFAULT_FILTERS = {
  search: '',
  categoryId: '',
  paymentMethod: '',
  dateFrom: '',
  dateTo: '',
  sortBy: 'date', // 'date' | 'amount' | 'name'
  sortDir: 'desc', // 'asc' | 'desc'
}

/** Applies search, filters, and sorting to an expense list, returning a new array. */
export function applyExpenseFilters(expenses, filters = DEFAULT_FILTERS) {
  const { search, categoryId, paymentMethod, dateFrom, dateTo, sortBy, sortDir } = filters
  const term = search.trim().toLowerCase()

  let result = expenses.filter((e) => {
    if (term && !`${e.name} ${e.notes ?? ''} ${(e.tags ?? []).join(' ')}`.toLowerCase().includes(term)) return false
    if (categoryId && e.categoryId !== categoryId) return false
    if (paymentMethod && e.paymentMethod !== paymentMethod) return false
    if (dateFrom && e.date < dateFrom) return false
    if (dateTo && e.date > dateTo) return false
    return true
  })

  const dir = sortDir === 'asc' ? 1 : -1
  result = [...result].sort((a, b) => {
    let cmp
    if (sortBy === 'amount') cmp = a.amount - b.amount
    else if (sortBy === 'name') cmp = a.name.localeCompare(b.name)
    else {
      // Date sort tie-breaks on time, then creation order for stability.
      cmp = `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`) || a.createdAt - b.createdAt
    }
    return cmp * dir
  })

  return result
}

/** True when any filter is active (used to pick the right empty state). */
export function hasActiveFilters(filters) {
  return Boolean(
    filters.search || filters.categoryId || filters.paymentMethod || filters.dateFrom || filters.dateTo,
  )
}
