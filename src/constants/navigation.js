/**
 * Primary navigation — single source of truth for routes + sidebar links.
 * `icon` is a lucide-react icon name (resolved where rendered).
 */
export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'LayoutDashboard', end: true },
  { to: '/expenses', label: 'Expenses', icon: 'Receipt' },
  { to: '/reports', label: 'Reports', icon: 'ChartPie' },
  { to: '/calendar', label: 'Calendar', icon: 'Calendar' },
  { to: '/history', label: 'History', icon: 'CalendarRange' },
  { to: '/settings', label: 'Settings', icon: 'Settings' },
]
