import { cn } from '@/utils'
import Icon from './Icon'

/**
 * Card — the rounded, soft-shadowed surface used everywhere.
 * Optional title/subtitle/icon header and an `action` slot (e.g. a button).
 * `hover` adds a subtle lift for clickable cards.
 */
export default function Card({
  title,
  subtitle,
  icon,
  action,
  hover = false,
  className,
  bodyClassName,
  children,
  ...props
}) {
  const hasHeader = title || subtitle || icon || action
  return (
    <div
      className={cn(
        'rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-card',
        hover && 'transition-shadow hover:shadow-card-hover',
        className,
      )}
      {...props}
    >
      {hasHeader && (
        <div className="flex items-center gap-3 px-5 pt-5">
          {icon && (
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-300 shrink-0">
              <Icon name={icon} size={18} />
            </span>
          )}
          <div className="min-w-0">
            {title && <h3 className="font-semibold truncate">{title}</h3>}
            {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>}
          </div>
          {action && <div className="ml-auto shrink-0">{action}</div>}
        </div>
      )}
      <div className={cn(hasHeader ? 'p-5' : 'p-5', bodyClassName)}>{children}</div>
    </div>
  )
}
