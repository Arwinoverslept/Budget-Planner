import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { useCurrency } from '@/hooks/useCurrency'
import { EmptyState } from '@/components/ui'
import { monthLabel } from '@/utils'

/**
 * Grouped bar chart comparing Spent vs Budget across recent months.
 * @param {{ data: {monthKey:string, label:string, total:number, budget:number}[] }} props
 */
export default function MonthlyComparisonChart({ data }) {
  const { format, formatCompact } = useCurrency()

  const hasData = data.some((d) => d.total > 0 || d.budget > 0)
  if (!hasData) {
    return <EmptyState icon="ChartPie" title="Not enough data" description="Monthly comparison builds up as you track more months." />
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} className="fill-slate-400" />
          <YAxis
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            className="fill-slate-400"
            width={48}
            tickFormatter={(v) => formatCompact(v)}
          />
          <Tooltip
            cursor={{ fill: 'rgb(148 163 184 / 0.1)' }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg px-3 py-2 text-sm">
                  <p className="font-medium mb-1">{monthLabel(payload[0].payload.monthKey)}</p>
                  {payload.map((p) => (
                    <p key={p.dataKey} className="text-slate-500 dark:text-slate-400">
                      <span style={{ color: p.color }}>●</span> {p.name}: {format(p.value)}
                    </p>
                  ))}
                </div>
              ) : null
            }
          />
          <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
          <Bar dataKey="budget" name="Budget" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
          <Bar dataKey="total" name="Spent" fill="var(--color-brand-500)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
