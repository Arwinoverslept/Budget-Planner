import { useState } from 'react'
import { Card, Button, Badge, ProgressBar, EmptyState } from '@/components/ui'
import { useMonthlyStats } from '@/hooks/useMonthlyStats'
import { useCurrency } from '@/hooks/useCurrency'
import { monthKeyOf, monthLabel, formatPercent } from '@/utils'
import BudgetFormModal from './BudgetFormModal'

/**
 * Budget summary for a month: budget, spent, remaining, usage % with an
 * animated progress bar and an alert badge. Auto-loads the current month by
 * default (pass `monthKey` for History). `readOnly` hides the set/edit action.
 */
export default function BudgetCard({ monthKey = monthKeyOf(), readOnly = false }) {
  const [modalOpen, setModalOpen] = useState(false)
  const stats = useMonthlyStats(monthKey)
  const { format } = useCurrency()

  // No budget yet — invite the user to set one.
  if (!stats.hasBudget) {
    return (
      <Card title="Monthly Budget" subtitle={monthLabel(monthKey)} icon="PiggyBank">
        <EmptyState
          icon="PiggyBank"
          title="No budget set"
          description={`Set a budget for ${monthLabel(monthKey)} to start tracking your spending.`}
          action={
            !readOnly && (
              <Button icon="Plus" onClick={() => setModalOpen(true)}>
                Set Budget
              </Button>
            )
          }
        />
        <BudgetFormModal open={modalOpen} onClose={() => setModalOpen(false)} monthKey={monthKey} />
      </Card>
    )
  }

  const remainingNegative = stats.remaining < 0

  return (
    <Card
      title="Monthly Budget"
      subtitle={monthLabel(monthKey)}
      icon="PiggyBank"
      action={
        !readOnly && (
          <Button size="sm" variant="outline" icon="Pencil" onClick={() => setModalOpen(true)}>
            Edit
          </Button>
        )
      }
    >
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {remainingNegative ? 'Over budget by' : 'Remaining'}
          </p>
          <p className={`text-3xl font-bold ${remainingNegative ? 'text-danger' : 'text-slate-800 dark:text-slate-100'}`}>
            {format(Math.abs(stats.remaining))}
          </p>
        </div>
        <Badge variant={stats.alert.severity}>{stats.alert.label}</Badge>
      </div>

      <ProgressBar
        value={stats.percentUsed}
        severity={stats.alert.severity}
        overBudget={stats.isOverBudget}
      />

      <div className="flex justify-between mt-3 text-sm">
        <span className="text-slate-500 dark:text-slate-400">
          Spent <span className="font-medium text-slate-700 dark:text-slate-200">{format(stats.total)}</span>
        </span>
        <span className="text-slate-500 dark:text-slate-400">
          {formatPercent(stats.percentUsed)} of{' '}
          <span className="font-medium text-slate-700 dark:text-slate-200">{format(stats.budget)}</span>
        </span>
      </div>

      <BudgetFormModal open={modalOpen} onClose={() => setModalOpen(false)} monthKey={monthKey} />
    </Card>
  )
}
