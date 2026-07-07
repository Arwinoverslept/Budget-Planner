import { Suspense, useEffect, useMemo, useState } from 'react'
import { Card, ChartSkeleton, EmptyState, Badge } from '@/components/ui'
import { MonthSelector } from '@/components/history'
import { BudgetCard } from '@/components/budget'
import { SummaryCards } from '@/components/dashboard'
import { ExpenseTable, ReceiptModal } from '@/components/expenses'
import { CategoryPieChart, DailySpendingChart } from '@/components/charts/lazy'
import { useMonthlyStats } from '@/hooks/useMonthlyStats'
import { useExpenseStore, useBudgetStore } from '@/store'
import {
  monthKeyOf, monthKeyOfISO, expensesForMonth, dailySeriesForMonth, applyExpenseFilters,
} from '@/utils'
import { DEFAULT_PAGE_SIZE } from '@/constants'

/**
 * Monthly History — browse any past month read-only. Reuses the exact same
 * components as the live app (BudgetCard, SummaryCards, charts, ExpenseTable)
 * driven purely by `monthKey`, so history and "now" never diverge. Nothing
 * here mutates data: previous months are never deleted or edited.
 */
export default function History() {
  const expenses = useExpenseStore((s) => s.expenses)
  const budgets = useBudgetStore((s) => s.budgets)

  const [month, setMonth] = useState(monthKeyOf())
  const [page, setPage] = useState(1)
  const [viewingReceipt, setViewingReceipt] = useState(null)

  // Months that have any data, for the quick-jump dropdown.
  const dataMonths = useMemo(() => {
    const set = new Set([...Object.keys(budgets), ...expenses.map((e) => monthKeyOfISO(e.date))])
    return [...set].sort((a, b) => b.localeCompare(a))
  }, [budgets, expenses])

  const stats = useMonthlyStats(month)

  // Sorted (newest-first) expenses for the selected month + pagination.
  const monthExpenses = useMemo(
    () => applyExpenseFilters(expensesForMonth(expenses, month)),
    [expenses, month],
  )
  const dailyData = useMemo(
    () => dailySeriesForMonth(expensesForMonth(expenses, month), month),
    [expenses, month],
  )

  useEffect(() => setPage(1), [month])
  const rows = monthExpenses.slice((page - 1) * DEFAULT_PAGE_SIZE, page * DEFAULT_PAGE_SIZE)

  const hasData = stats.hasBudget || stats.count > 0

  return (
    <div className="space-y-6">
      {/* Month browser header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Monthly History</h2>
          <Badge variant="neutral">Read-only</Badge>
        </div>
        <MonthSelector value={month} onChange={setMonth} months={dataMonths} />
      </div>

      {!hasData ? (
        <Card>
          <EmptyState
            icon="CalendarRange"
            title="No data for this month"
            description="There's no budget or expenses recorded for this period. Use the arrows to browse other months."
          />
        </Card>
      ) : (
        <>
          <BudgetCard monthKey={month} readOnly />

          <SummaryCards stats={stats} />

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Spending by Category" icon="ChartPie">
              <Suspense fallback={<ChartSkeleton height="h-40" />}>
                <CategoryPieChart data={stats.byCategory} />
              </Suspense>
            </Card>
            <Card title="Daily Spending" icon="TrendingUp">
              <Suspense fallback={<ChartSkeleton height="h-56" />}>
                <DailySpendingChart data={dailyData} />
              </Suspense>
            </Card>
          </div>

          <Card title="Transactions" subtitle={`${monthExpenses.length} this month`} icon="Receipt">
            {monthExpenses.length === 0 ? (
              <EmptyState icon="Receipt" title="No transactions" description="No expenses were logged this month." />
            ) : (
              <ExpenseTable
                rows={rows}
                readOnly
                onViewReceipt={setViewingReceipt}
                pagination={{
                  page,
                  pageSize: DEFAULT_PAGE_SIZE,
                  total: monthExpenses.length,
                  onPageChange: setPage,
                }}
              />
            )}
          </Card>
        </>
      )}

      <ReceiptModal expense={viewingReceipt} onClose={() => setViewingReceipt(null)} />
    </div>
  )
}
