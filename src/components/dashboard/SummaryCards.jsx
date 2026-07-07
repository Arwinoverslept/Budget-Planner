import { useCategoryStore } from '@/store'
import { useCurrency } from '@/hooks/useCurrency'
import { formatPercent, formatDateShort } from '@/utils'
import StatCard from './StatCard'

/**
 * The 9 headline metrics for the month, derived entirely from `stats`
 * (computeMonthlyStats). Category name is resolved through the store so the
 * "top category" card reads nicely.
 */
export default function SummaryCards({ stats }) {
  const { format } = useCurrency()
  const getCategoryById = useCategoryStore((s) => s.getCategoryById)

  const topCategory = stats.highestCategory
    ? getCategoryById(stats.highestCategory.categoryId)
    : null

  const cards = [
    {
      icon: 'PiggyBank',
      label: 'Monthly Budget',
      value: stats.hasBudget ? format(stats.budget) : '—',
      accent: 'brand',
    },
    {
      icon: 'CircleDollarSign',
      label: 'Total Expenses',
      value: format(stats.total),
      accent: 'slate',
    },
    {
      icon: 'Wallet',
      label: stats.remaining < 0 ? 'Over Budget' : 'Remaining',
      value: stats.hasBudget ? format(Math.abs(stats.remaining)) : '—',
      accent: stats.remaining < 0 ? 'danger' : 'success',
      valueClass: stats.remaining < 0 ? 'text-danger' : undefined,
    },
    {
      icon: 'ChartPie',
      label: 'Budget Used',
      value: stats.hasBudget ? formatPercent(stats.percentUsed) : '—',
      accent: stats.alert.severity === 'success' ? 'success' : stats.alert.severity,
    },
    {
      icon: 'Receipt',
      label: 'Transactions',
      value: stats.count,
      accent: 'brand',
    },
    {
      icon: 'Calendar',
      label: 'Avg Daily Spending',
      value: format(stats.avgDaily),
      sub: `over ${stats.elapsedDays} day${stats.elapsedDays === 1 ? '' : 's'}`,
      accent: 'slate',
    },
    {
      icon: 'TrendingUp',
      label: 'Largest Expense',
      value: stats.largestExpense ? format(stats.largestExpense.amount) : '—',
      sub: stats.largestExpense?.name,
      accent: 'warning',
    },
    {
      icon: 'Tag',
      label: 'Top Category',
      value: topCategory ? topCategory.name : '—',
      sub: stats.highestCategory ? format(stats.highestCategory.total) : undefined,
      accent: 'brand',
    },
    {
      icon: 'CalendarRange',
      label: 'Highest Spending Day',
      value: stats.highestDay ? formatDateShort(stats.highestDay.date) : '—',
      sub: stats.highestDay ? format(stats.highestDay.total) : undefined,
      accent: 'slate',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
      {cards.map((c) => (
        <StatCard key={c.label} {...c} />
      ))}
    </div>
  )
}
