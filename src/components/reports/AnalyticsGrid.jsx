import { useCategoryStore } from '@/store'
import { useCurrency } from '@/hooks/useCurrency'
import { formatPercent, formatDateShort } from '@/utils'
import { StatCard } from '@/components/dashboard'

/**
 * The analytics figures required by the Reports page: averages, extremes,
 * top category, budget usage, and the end-of-month projection. All derived
 * from computeMonthlyStats (via useMonthlyStats) so nothing is recomputed.
 */
export default function AnalyticsGrid({ stats }) {
  const { format } = useCurrency()
  const getCategoryById = useCategoryStore((s) => s.getCategoryById)
  const topCategory = stats.highestCategory ? getCategoryById(stats.highestCategory.categoryId) : null

  const cards = [
    { icon: 'Calendar', label: 'Average Daily Spending', value: format(stats.avgDaily), sub: `over ${stats.elapsedDays} days`, accent: 'brand' },
    { icon: 'TrendingUp', label: 'Largest Expense', value: stats.largestExpense ? format(stats.largestExpense.amount) : '—', sub: stats.largestExpense?.name, accent: 'warning' },
    { icon: 'CalendarRange', label: 'Highest Spending Day', value: stats.highestDay ? formatDateShort(stats.highestDay.date) : '—', sub: stats.highestDay ? format(stats.highestDay.total) : undefined, accent: 'danger' },
    { icon: 'TrendingDown', label: 'Lowest Spending Day', value: stats.lowestDay ? formatDateShort(stats.lowestDay.date) : '—', sub: stats.lowestDay ? format(stats.lowestDay.total) : undefined, accent: 'success' },
    { icon: 'Tag', label: 'Top Spending Category', value: topCategory ? topCategory.name : '—', sub: stats.highestCategory ? format(stats.highestCategory.total) : undefined, accent: 'brand' },
    { icon: 'ChartPie', label: 'Budget Usage', value: stats.hasBudget ? formatPercent(stats.percentUsed) : '—', accent: stats.alert.severity === 'success' ? 'success' : stats.alert.severity },
    { icon: 'CircleDollarSign', label: 'Projected End-of-Month', value: stats.hasBudget ? format(stats.projectedEndOfMonth) : '—', sub: 'at current pace', accent: 'slate' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      {cards.map((c) => (
        <StatCard key={c.label} {...c} />
      ))}
    </div>
  )
}
