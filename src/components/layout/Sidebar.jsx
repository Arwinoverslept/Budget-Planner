import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '@/constants'
import Icon from '@/components/ui/Icon'

/**
 * Left navigation sidebar.
 *
 * Responsive strategy:
 * - Desktop (lg+): permanently visible, static column.
 * - Mobile/tablet: slides in as an overlay drawer controlled by `open`.
 *   AppLayout renders the dimmed backdrop and owns the open/close state.
 */
export default function Sidebar({ open, onClose }) {
  return (
    <aside
      className={[
        'fixed inset-y-0 left-0 z-40 w-64 flex flex-col',
        'bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800',
        'transform transition-transform duration-300 ease-in-out',
        open ? 'translate-x-0' : '-translate-x-full',
        'lg:translate-x-0 lg:static lg:z-auto',
      ].join(' ')}
    >
      {/* Brand */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-200 dark:border-slate-800">
        <span className="grid place-items-center w-9 h-9 rounded-xl bg-brand-600 text-white shrink-0">
          <Icon name="Wallet" size={20} />
        </span>
        <div className="leading-tight">
          <p className="font-semibold">Budget Planner</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Expense Tracker</p>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800',
              ].join(' ')
            }
          >
            <Icon name={item.icon} size={19} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
          v0.1 · Local-first
        </p>
      </div>
    </aside>
  )
}
