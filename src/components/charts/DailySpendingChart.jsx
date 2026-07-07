import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts'
import { useCurrency } from '@/hooks/useCurrency'
import { EmptyState } from '@/components/ui'
import { formatDateShort } from '@/utils'

/**
 * Daily spending area chart across a month.
 * @param {{ data: {date:string, day:number, total:number}[] }} props
 * `data` is a zero-filled series (dailySeriesForMonth) so gaps read as flat.
 */
export default function DailySpendingChart({ data }) {
  const { format, formatCompact } = useCurrency()

  const hasSpending = data.some((d) => d.total > 0)
  if (!hasSpending) {
    return <EmptyState icon="TrendingUp" title="No daily data" description="Daily spending appears once you log expenses this month." />
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-brand-500)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--color-brand-500)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            className="fill-slate-400"
            interval={4}
          />
          <YAxis
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            className="fill-slate-400"
            width={48}
            tickFormatter={(v) => formatCompact(v)}
          />
          <Tooltip
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg px-3 py-2 text-sm">
                  <p className="font-medium">{formatDateShort(payload[0].payload.date)}</p>
                  <p className="text-slate-500 dark:text-slate-400">{format(payload[0].value)}</p>
                </div>
              ) : null
            }
          />
          <Area
            type="monotone"
            dataKey="total"
            stroke="var(--color-brand-600)"
            strokeWidth={2}
            fill="url(#spendFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
