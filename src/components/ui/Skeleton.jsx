import { cn } from '@/utils'

/**
 * Skeleton — animated placeholder block shown while data loads.
 * Compose several to mimic a card/row layout. `SkeletonText` renders a
 * stack of shimmering lines.
 */
export function Skeleton({ className, ...rest }) {
  return (
    <div className={cn('animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800', className)} {...rest} />
  )
}

export function SkeletonText({ lines = 3, className }) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn('h-3', i === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  )
}

export default Skeleton
