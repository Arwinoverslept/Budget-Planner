import { Skeleton } from './Skeleton'

/** Placeholder shown while a lazily-loaded chart chunk is fetched. */
export default function ChartSkeleton({ height = 'h-56' }) {
  return (
    <div className={`w-full ${height} grid place-items-center`}>
      <div className="w-full h-full flex items-end gap-2 px-2 pb-2 opacity-60">
        {[40, 65, 30, 80, 55, 70, 45, 60].map((h, i) => (
          <Skeleton key={i} className="flex-1" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  )
}
