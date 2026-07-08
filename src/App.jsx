import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import RequireAuth from '@/components/auth/RequireAuth'
import { Icon } from '@/components/ui'
import { useTheme } from '@/hooks/useTheme'
import { useDataSync } from '@/hooks/useDataSync'
import { useAuthStore } from '@/store'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Expenses from '@/pages/Expenses'
import Reports from '@/pages/Reports'
import Calendar from '@/pages/Calendar'
import History from '@/pages/History'
import Settings from '@/pages/Settings'

/** Full-screen spinner shown while the auth session is being restored. */
function BootScreen() {
  return (
    <div className="min-h-screen grid place-items-center bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col items-center gap-3 text-slate-400">
        <span className="grid place-items-center w-12 h-12 rounded-2xl bg-brand-600 text-white animate-pulse">
          <Icon name="Wallet" size={24} />
        </span>
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
      </div>
    </div>
  )
}

/**
 * Root component: restores the auth session, applies theme, mounts toasts,
 * and defines routes. Protected pages live inside AppLayout behind RequireAuth;
 * /login is public.
 */
export default function App() {
  const { theme } = useTheme() // applies light/dark/system to <html>

  const initialized = useAuthStore((s) => s.initialized)
  const init = useAuthStore((s) => s.init)
  useEffect(() => {
    init()
  }, [init])

  // Loads the user's data once auth settles; false while loading.
  const dataReady = useDataSync()

  if (!initialized || !dataReady) return <BootScreen />

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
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
