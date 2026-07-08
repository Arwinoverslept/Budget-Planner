import { Navigate } from 'react-router-dom'
import { isSupabaseConfigured } from '@/lib/supabase'
import { useAuthStore } from '@/store'

/**
 * Route guard. When Supabase is configured, redirects unauthenticated users to
 * /login. In local-only mode (no backend), it's a no-op so the offline app
 * keeps working without accounts.
 */
export default function RequireAuth({ children }) {
  const user = useAuthStore((s) => s.user)
  if (!isSupabaseConfigured) return children
  if (!user) return <Navigate to="/login" replace />
  return children
}
