import { NavLink } from 'react-router-dom'
import { toast } from 'sonner'
import { NAV_ITEMS } from '@/constants'
import Icon from '@/components/ui/Icon'
import { isSupabaseConfigured } from '@/lib/supabase'
import { useAuthStore } from '@/store'

/**
 * Left navigation sidebar.
 *
 * Responsive strategy:
 * - Desktop (lg+): permanently visible, static column.
 * - Mobile/tablet: slides in as an overlay drawer controlled by `open`.
 *   AppLayout renders the dimmed backdrop and owns the open/close state.
 */
export default function Sidebar({ open, onClose }) {
  const user = useAuthStore((s) => s.user)
  const signOut = useAuthStore((s) => s.signOut)

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out.')
  }

  return (
    <aside
      className={[
        'fixed inset-y-0 left-0 z-40 w-64 flex flex-col',
        'bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800',
        'transform transition-transform duration-300 ease-in-out',
        open ? 'translate-x-0' : '-translate-x-full',
        // Desktop: sticky full-height column so the account footer stays pinned
        // to the bottom of the viewport even while the page content scrolls.
        'lg:translate-x-0 lg:sticky lg:inset-y-auto lg:top-0 lg:h-screen lg:z-auto',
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
        {isSupabaseConfigured && user ? (
          <div className="flex items-center gap-2">
            <span className="grid place-items-center w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 text-sm font-semibold shrink-0">
              {user.email?.[0]?.toUpperCase() ?? '?'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate flex-1" title={user.email}>
              {user.email}
            </span>
            <button
              onClick={handleSignOut}
              className="grid place-items-center w-8 h-8 rounded-lg text-slate-400 hover:text-danger hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              aria-label="Sign out"
              title="Sign out"
            >
              <Icon name="X" size={16} />
            </button>
          </div>
        ) : (
          <p className="text-xs text-slate-400 dark:text-slate-500 text-center">v0.1 · Local-first</p>
        )}
      </div>
    </aside>
  )
}
