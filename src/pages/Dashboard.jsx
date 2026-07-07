import { Suspense, useMemo } from 'react'
import { Card, ChartSkeleton } from '@/components/ui'
import { BudgetCard } from '@/components/budget'
import { SummaryCards, RecentTransactions } from '@/components/dashboard'
import { CategoryPieChart, DailySpendingChart } from '@/components/charts/lazy'
import { useMonthlyStats } from '@/hooks/useMonthlyStats'
import { useExpenseStore } from '@/store'
import { monthKeyOf, expensesForMonth, dailySeriesForMonth } from '@/utils'

/**
 * Dashboard — the monthly overview, tying every feature together.
 * All figures come from useMonthlyStats(current month), so any expense or
 * budget change recomputes the entire page instantly.
 */
export default function Dashboard() {
  const monthKey = monthKeyOf()
  const stats = useMonthlyStats(monthKey)
  const expenses = useExpenseStore((s) => s.expenses)

  // Zero-filled daily series for the area chart.
  const dailyData = useMemo(
    () => dailySeriesForMonth(expensesForMonth(expenses, monthKey), monthKey),
    [expenses, monthKey],
  )

  return (
    <div className="space-y-6">
      {/* Budget progress hero */}
      <BudgetCard monthKey={monthKey} />

      {/* Summary metrics */}
      <SummaryCards stats={stats} />

      {/* Charts (lazy-loaded — Recharts is split into its own chunk) */}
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

      {/* Recent transactions */}
      <RecentTransactions />
    </div>
  )
}
