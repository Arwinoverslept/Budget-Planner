import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { useTheme } from '@/hooks/useTheme'
import { useRecurringGenerator } from '@/hooks/useRecurringGenerator'
import Dashboard from '@/pages/Dashboard'
import Expenses from '@/pages/Expenses'
import Reports from '@/pages/Reports'
import Calendar from '@/pages/Calendar'
import History from '@/pages/History'
import Settings from '@/pages/Settings'

/**
 * Root component: applies the theme, mounts global toasts, and defines routes.
 * All pages render inside AppLayout (shared sidebar + navbar shell).
 */
export default function App() {
  const { theme } = useTheme() // applies light/dark/system to <html>
  useRecurringGenerator() // materializes due recurring expenses on load

  return (
    <>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          {/* Unknown routes fall back to the dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>

      <Toaster theme={theme} position="top-right" richColors closeButton />
    </>
  )
}
