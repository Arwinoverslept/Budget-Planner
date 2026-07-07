/**
 * Calculations engine — the analytical core of the app.
 *
 * Every function is PURE: it takes data in and returns derived numbers, with
 * no store or Date side effects (a `now` param is injectable for testing).
 * The dashboard, reports, alerts, and history all read from here, so metrics
 * are defined exactly once.
 */
import { BUDGET_ALERT_THRESHOLDS } from '@/constants'
import { monthKeyOfISO, daysInMonthKey, elapsedDaysInMonth, monthShortLabel } from './date'

/** Sums the `amount` of a list of expenses. */
export function sumAmount(expenses) {
  return expenses.reduce((total, e) => total + (Number(e.amount) || 0), 0)
}

/** Filters expenses down to a single month key ("YYYY-MM"). */
export function expensesForMonth(expenses, monthKey) {
  return expenses.filter((e) => monthKeyOfISO(e.date) === monthKey)
}

/** Groups expenses by categoryId -> total, sorted descending by total. */
export function totalsByCategory(expenses) {
  const map = new Map()
  for (const e of expenses) {
    map.set(e.categoryId, (map.get(e.categoryId) || 0) + (Number(e.amount) || 0))
  }
  return [...map.entries()]
    .map(([categoryId, total]) => ({ categoryId, total }))
    .sort((a, b) => b.total - a.total)
}

/** Groups expenses by ISO date -> total, sorted ascending by date. */
export function totalsByDay(expenses) {
  const map = new Map()
  for (const e of expenses) {
    map.set(e.date, (map.get(e.date) || 0) + (Number(e.amount) || 0))
  }
  return [...map.entries()]
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * Builds a full daily series for a month (every day present, zero-filled),
 * ideal for the line chart so gaps render as flat rather than skipped.
 */
export function dailySeriesForMonth(expenses, monthKey) {
  const totals = new Map(totalsByDay(expenses).map((d) => [d.date, d.total]))
  const days = daysInMonthKey(monthKey)
  const series = []
  for (let day = 1; day <= days; day++) {
    const date = `${monthKey}-${String(day).padStart(2, '0')}`
    series.push({ date, day, total: totals.get(date) || 0 })
  }
  return series
}

/**
 * Builds monthly comparison rows (spent vs budget) for the bar chart.
 * @param {Expense[]} allExpenses
 * @param {Object.<string,number>} budgets  Month-keyed budget map.
 * @param {string[]} monthKeys              Months to include, oldest first.
 */
export function buildMonthlyComparison(allExpenses, budgets, monthKeys) {
  return monthKeys.map((monthKey) => ({
    monthKey,
    label: monthShortLabel(monthKey),
    total: sumAmount(expensesForMonth(allExpenses, monthKey)),
    budget: budgets[monthKey] ?? 0,
  }))
}

/** Determines the current budget-alert state from percent used. */
export function getBudgetAlert(percentUsed) {
  if (percentUsed > 100) {
    return { level: 'over', threshold: 100, severity: 'danger', label: 'Over budget' }
  }
  // Highest crossed threshold wins.
  let crossed = null
  for (const t of BUDGET_ALERT_THRESHOLDS) {
    if (percentUsed >= t) crossed = t
  }
  if (crossed === null) return { level: 'ok', threshold: 0, severity: 'success', label: 'On track' }

  const severity = crossed >= 100 ? 'danger' : crossed >= 90 ? 'danger' : crossed >= 75 ? 'warning' : 'warning'
  const label = crossed >= 100 ? 'Budget reached' : `${crossed}% of budget used`
  return { level: String(crossed), threshold: crossed, severity, label }
}

/**
 * Computes the complete metric set for one month.
 *
 * @param {import('@/lib/models').Expense[]} allExpenses  Full expense list.
 * @param {number} budget      The month's budget (0 if unset).
 * @param {string} monthKey    "YYYY-MM".
 * @param {Date}   [now]       Injectable clock for elapsed-days/projection.
 * @returns aggregated stats object consumed by dashboard & reports.
 */
export function computeMonthlyStats(allExpenses, budget = 0, monthKey, now = new Date()) {
  const expenses = expensesForMonth(allExpenses, monthKey)
  const total = sumAmount(expenses)
  const count = expenses.length
  const remaining = budget - total
  const percentUsed = budget > 0 ? (total / budget) * 100 : 0

  const byCategory = totalsByCategory(expenses)
  const byDay = totalsByDay(expenses)

  const highestCategory = byCategory[0] ?? null
  const largestExpense = expenses.reduce(
    (max, e) => (e.amount > (max?.amount ?? -Infinity) ? e : max),
    null,
  )

  // Highest / lowest spending days — only among days that actually had spending.
  const highestDay = byDay.reduce((max, d) => (d.total > (max?.total ?? -Infinity) ? d : max), null)
  const lowestDay = byDay.reduce((min, d) => (d.total < (min?.total ?? Infinity) ? d : min), null)

  const elapsed = elapsedDaysInMonth(monthKey, now)
  const daysInMonth = daysInMonthKey(monthKey)
  const avgDaily = elapsed > 0 ? total / elapsed : 0
  const projectedEndOfMonth = avgDaily * daysInMonth

  return {
    monthKey,
    budget,
    total,
    remaining,
    percentUsed,
    count,
    avgDaily,
    projectedEndOfMonth,
    daysInMonth,
    elapsedDays: elapsed,
    largestExpense,
    highestCategory,
    highestDay,
    lowestDay,
    byCategory,
    byDay,
    alert: getBudgetAlert(percentUsed),
    isOverBudget: budget > 0 && total > budget,
  }
}
