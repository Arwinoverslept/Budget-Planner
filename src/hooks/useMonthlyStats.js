import { useMemo } from 'react'
import { useExpenseStore, useBudgetStore } from '@/store'
import { computeMonthlyStats, monthKeyOf } from '@/utils'

/**
 * The central data hook: given a month key (defaults to the current month),
 * returns the full computed stat set for that month.
 *
 * Subscribes to the expenses + budgets stores, so ANY change (add/edit/delete
 * an expense, edit the budget) recomputes and re-renders instantly — this is
 * the "update the dashboard immediately / recalculate" loop, in one place.
 *
 * Reused by Dashboard, Reports, History, and BudgetCard so metrics stay DRY.
 */
export function useMonthlyStats(monthKey = monthKeyOf()) {
  const expenses = useExpenseStore((s) => s.expenses)
  const budget = useBudgetStore((s) => s.budgets[monthKey] ?? 0)
  const hasBudget = useBudgetStore((s) => monthKey in s.budgets)

  const stats = useMemo(
    () => computeMonthlyStats(expenses, budget, monthKey),
    [expenses, budget, monthKey],
  )

  return { ...stats, hasBudget }
}
