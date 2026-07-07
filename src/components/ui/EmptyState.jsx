import Icon from './Icon'

/**
 * Friendly placeholder for empty lists/tables (no expenses yet, no results
 * after filtering, etc.). Optional `action` slot for a primary CTA.
 */
export default function EmptyState({ icon = 'Info', title, description, action }) {
  return (
    <div className="text-center py-12 px-6">
      <span className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
        <Icon name={icon} size={26} />
      </span>
      {title && <h3 className="font-semibold mb-1">{title}</h3>}
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">{description}</p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}
