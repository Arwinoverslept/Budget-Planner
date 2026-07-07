import { useMemo, useState } from 'react'
import { Card, Badge } from '@/components/ui'
import { MonthSelector } from '@/components/history'
import { ReceiptModal } from '@/components/expenses'
import { useExpenseStore } from '@/store'
import { useCurrency } from '@/hooks/useCurrency'
import {
  monthKeyOf, calendarMatrix, expensesForMonth, totalsByDay, todayISO,
  formatDateLong, formatTime, cn,
} from '@/utils'
import DayDetailModal from './DayDetailModal'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/**
 * Calendar month view: each day cell shows its total spending (tinted by
 * intensity). Clicking a day opens that day's transactions.
 */
export default function CalendarView() {
  const expenses = useExpenseStore((s) => s.expenses)
  const { format, formatCompact } = useCurrency()

  const [month, setMonth] = useState(monthKeyOf())
  const [selectedDate, setSelectedDate] = useState(null)
  const [viewingReceipt, setViewingReceipt] = useState(null)

  const monthExpenses = useMemo(() => expensesForMonth(expenses, month), [expenses, month])
  const weeks = useMemo(() => calendarMatrix(month), [month])

  // date -> total + count for quick cell lookups.
  const byDay = useMemo(() => {
    const totals = new Map(totalsByDay(monthExpenses).map((d) => [d.date, d.total]))
    const counts = new Map()
    for (const e of monthExpenses) counts.set(e.date, (counts.get(e.date) || 0) + 1)
    return { totals, counts, max: Math.max(1, ...totals.values()) }
  }, [monthExpenses])

  const today = todayISO()
  const dayExpenses = selectedDate ? monthExpenses.filter((e) => e.date === selectedDate) : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Calendar</h2>
        <MonthSelector value={month} onChange={setMonth} months={[]} />
      </div>

      <Card bodyClassName="p-3 md:p-4">
        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-1.5 mb-1.5">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-center text-xs font-medium text-slate-400 py-1">{d}</div>
          ))}
        </div>

        {/* Weeks */}
        <div className="space-y-1.5">
          {weeks.map((week, wi) => (
            <div key={wi} className="grid grid-cols-7 gap-1.5">
              {week.map((cell, ci) => {
                if (!cell) return <div key={ci} />
                const total = byDay.totals.get(cell.date) || 0
                const count = byDay.counts.get(cell.date) || 0
                const intensity = total > 0 ? 0.12 + 0.5 * (total / byDay.max) : 0
                const isToday = cell.date === today

                return (
                  <button
                    key={ci}
                    onClick={() => count > 0 && setSelectedDate(cell.date)}
                    disabled={count === 0}
                    className={cn(
                      'aspect-square sm:aspect-[4/3] rounded-lg border p-1.5 text-left flex flex-col transition-colors',
                      count > 0
                        ? 'border-slate-200 dark:border-slate-700 hover:border-brand-500 cursor-pointer'
                        : 'border-transparent cursor-default',
                      isToday && 'ring-2 ring-brand-500',
                    )}
                    style={total > 0 ? { backgroundColor: `rgb(99 102 241 / ${intensity})` } : undefined}
                  >
                    <span className={cn('text-xs', isToday ? 'font-bold text-brand-600 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400')}>
                      {cell.day}
                    </span>
                    {total > 0 && (
                      <span className="mt-auto text-[10px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {formatCompact(total)}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </Card>

      <DayDetailModal
        open={!!selectedDate}
        onClose={() => setSelectedDate(null)}
        date={selectedDate}
        expenses={dayExpenses}
        format={format}
        formatDateLong={formatDateLong}
        formatTime={formatTime}
        onViewReceipt={setViewingReceipt}
      />
      <ReceiptModal expense={viewingReceipt} onClose={() => setViewingReceipt(null)} />
    </div>
  )
}
