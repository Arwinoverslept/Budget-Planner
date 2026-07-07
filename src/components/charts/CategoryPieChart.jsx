import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { useCategoryStore } from '@/store'
import { useCurrency } from '@/hooks/useCurrency'
import { EmptyState } from '@/components/ui'
import { formatPercent } from '@/utils'

/**
 * Donut chart of spending by category.
 * @param {{ data: {categoryId:string, total:number}[] }} props
 * Presentational: resolves names/colors from the store and renders a custom
 * legend so we control the layout (name · amount · %).
 */
export default function CategoryPieChart({ data }) {
  const getCategoryById = useCategoryStore((s) => s.getCategoryById)
  const { format } = useCurrency()

  const total = data.reduce((sum, d) => sum + d.total, 0)

  if (!data.length || total === 0) {
    return <EmptyState icon="ChartPie" title="No spending yet" description="Category breakdown appears once you log expenses." />
  }

  const slices = data.map((d) => {
    const cat = getCategoryById(d.categoryId)
    return { name: cat.name, color: cat.color, value: d.total, percent: (d.total / total) * 100 }
  })

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="w-40 h-40 shrink-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={slices} dataKey="value" nameKey="name" innerRadius={52} outerRadius={72} paddingAngle={2} stroke="none">
              {slices.map((s) => (
                <Cell key={s.name} fill={s.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <div className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg px-3 py-2 text-sm">
                    <p className="font-medium">{payload[0].payload.name}</p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {format(payload[0].value)} · {formatPercent(payload[0].payload.percent)}
                    </p>
                  </div>
                ) : null
              }
            />
          </PieChart>
        </ResponsiveContainer>
        {/* Center total */}
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="text-center">
            <p className="text-xs text-slate-400">Total</p>
            <p className="text-sm font-bold">{format(total)}</p>
          </div>
        </div>
      </div>

      {/* Legend — top categories */}
      <ul className="flex-1 w-full space-y-1.5 min-w-0">
        {slices.slice(0, 6).map((s) => (
          <li key={s.name} className="flex items-center gap-2 text-sm">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
            <span className="truncate flex-1">{s.name}</span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">{format(s.value)}</span>
            <span className="text-xs text-slate-400 w-10 text-right tabular-nums">{formatPercent(s.percent)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
