import { Suspense, useMemo } from 'react'
import { Card, ChartSkeleton } from '@/components/ui'
import { BudgetAlerts, AnalyticsGrid } from '@/components/reports'
import { CategoryPieChart, DailySpendingChart, MonthlyComparisonChart } from '@/components/charts/lazy'
import { useMonthlyStats } from '@/hooks/useMonthlyStats'
import { useExpenseStore, useBudgetStore } from '@/store'
import {
  monthKeyOf, monthLabel, expensesForMonth, dailySeriesForMonth,
  recentMonthKeys, buildMonthlyComparison,
} from '@/utils'

/**
 * Reports & Analytics for the current month, plus a multi-month comparison.
 * Everything derives from the shared stats engine; charts are lazy-loaded.
 */
export default function Reports() {
  const monthKey = monthKeyOf()
  const stats = useMonthlyStats(monthKey)
  const expenses = useExpenseStore((s) => s.expenses)
  const budgets = useBudgetStore((s) => s.budgets)

  const dailyData = useMemo(
    () => dailySeriesForMonth(expensesForMonth(expenses, monthKey), monthKey),
    [expenses, monthKey],
  )

  const comparisonData = useMemo(
    () => buildMonthlyComparison(expenses, budgets, recentMonthKeys(6, monthKey)),
    [expenses, budgets, monthKey],
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Analytics · {monthLabel(monthKey)}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Automatic monthly, daily, and category reports.
        </p>
      </div>

      <BudgetAlerts stats={stats} />

      <AnalyticsGrid stats={stats} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Category Report" subtitle="Spending breakdown" icon="ChartPie">
          <Suspense fallback={<ChartSkeleton height="h-40" />}>
            <CategoryPieChart data={stats.byCategory} />
          </Suspense>
        </Card>
        <Card title="Daily Report" subtitle="Spending per day" icon="TrendingUp">
          <Suspense fallback={<ChartSkeleton height="h-56" />}>
            <DailySpendingChart data={dailyData} />
          </Suspense>
        </Card>
      </div>

      <Card title="Monthly Comparison" subtitle="Spent vs budget · last 6 months" icon="CalendarRange">
        <Suspense fallback={<ChartSkeleton height="h-64" />}>
          <MonthlyComparisonChart data={comparisonData} />
        </Suspense>
      </Card>
    </div>
  )
}
