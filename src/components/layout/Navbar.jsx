import { useLocation } from 'react-router-dom'
import { NAV_ITEMS } from '@/constants'
import { useTheme } from '@/hooks/useTheme'
import { monthKeyOf, monthLabel } from '@/utils'
import Icon from '@/components/ui/Icon'

/** Derives the current page's title from the active route. */
function usePageTitle() {
  const { pathname } = useLocation()
  const match =
    NAV_ITEMS.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to) && i.to !== '/')) ??
    NAV_ITEMS[0]
  return match.label
}

/**
 * Top bar: hamburger (mobile), page title, current-month pill, theme toggle.
 * Sticky so it stays put while content scrolls.
 */
export default function Navbar({ onMenuClick }) {
  const title = usePageTitle()
  const { isDark, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-30 h-16 flex items-center gap-3 px-4 md:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden grid place-items-center w-10 h-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-label="Open menu"
      >
        <Icon name="Menu" size={20} />
      </button>

      <h1 className="text-lg md:text-xl font-semibold">{title}</h1>

      <div className="ml-auto flex items-center gap-2">
        <span className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          <Icon name="Calendar" size={15} />
          {monthLabel(monthKeyOf())}
        </span>

        <button
          onClick={toggleTheme}
          className="grid place-items-center w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Toggle theme"
        >
          <Icon name={isDark ? 'Sun' : 'Moon'} size={18} />
        </button>
      </div>
    </header>
  )
}
