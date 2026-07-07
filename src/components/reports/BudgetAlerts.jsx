import { Card, Badge, Icon, EmptyState } from '@/components/ui'
import { useCurrency } from '@/hooks/useCurrency'
import { formatPercent } from '@/utils'
import { BUDGET_ALERT_THRESHOLDS } from '@/constants'
import { cn } from '@/utils'

const SEVERITY_STYLES = {
  success: { icon: 'Check', banner: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' },
  warning: { icon: 'AlertTriangle', banner: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' },
  danger: { icon: 'AlertTriangle', banner: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400' },
}

/**
 * Budget alerts for the month: the current status banner, the 50/75/90/100
 * threshold tracker, and a projected end-of-month warning based on the
 * current daily pace.
 */
export default function BudgetAlerts({ stats }) {
  const { format } = useCurrency()

  if (!stats.hasBudget) {
    return (
      <Card title="Budget Alerts" icon="AlertTriangle">
        <EmptyState icon="PiggyBank" title="No budget set" description="Set a monthly budget to receive spending alerts." />
      </Card>
    )
  }

  const style = SEVERITY_STYLES[stats.alert.severity] ?? SEVERITY_STYLES.success
  const projOver = stats.budget > 0 && stats.projectedEndOfMonth > stats.budget
  const projDiff = Math.abs(stats.projectedEndOfMonth - stats.budget)

  return (
    <Card title="Budget Alerts" icon="AlertTriangle">
      {/* Current status banner */}
      <div className={cn('flex items-center gap-3 rounded-xl px-4 py-3 mb-4', style.banner)}>
        <Icon name={style.icon} size={20} />
        <div>
          <p className="font-semibold">
            {stats.isOverBudget ? `Over budget by ${format(Math.abs(stats.remaining))}` : stats.alert.label}
          </p>
          <p className="text-sm opacity-80">
            {format(stats.total)} of {format(stats.budget)} · {formatPercent(stats.percentUsed)} used
          </p>
        </div>
      </div>

      {/* Threshold tracker */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {BUDGET_ALERT_THRESHOLDS.map((t) => {
          const reached = stats.percentUsed >= t
          return (
            <div
              key={t}
              className={cn(
                'rounded-xl border py-2.5 text-center transition-colors',
                reached
                  ? t >= 90
                    ? 'border-red-200 bg-red-50 text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400'
                    : 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400',
              )}
            >
              <div className="flex items-center justify-center gap-1 text-sm font-semibold">
                {reached && <Icon name="Check" size={13} />}
                {t}%
              </div>
            </div>
          )
        })}
      </div>

      {/* Projection */}
      <div className="flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 px-4 py-3">
        <Icon name="TrendingUp" size={18} className="text-slate-400 mt-0.5" />
        <div className="text-sm">
          <p className="font-medium">Projected end-of-month: {format(stats.projectedEndOfMonth)}</p>
          <p className="text-slate-500 dark:text-slate-400">
            At your current pace, you're on track to be{' '}
            <span className={projOver ? 'text-danger font-medium' : 'text-success font-medium'}>
              {format(projDiff)} {projOver ? 'over' : 'under'}
            </span>{' '}
            budget.
          </p>
        </div>
      </div>
    </Card>
  )
}
