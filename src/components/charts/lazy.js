import { lazy } from 'react'

/**
 * Lazily-loaded chart components. Recharts is a large dependency; importing
 * charts through React.lazy splits it into its own chunk so the initial app
 * shell paints fast and the chart code loads on demand (wrap usage in
 * <Suspense fallback={<ChartSkeleton />}>).
 */
export const CategoryPieChart = lazy(() => import('./CategoryPieChart'))
export const DailySpendingChart = lazy(() => import('./DailySpendingChart'))
export const MonthlyComparisonChart = lazy(() => import('./MonthlyComparisonChart'))
