import { createClient } from '@supabase/supabase-js'

/**
 * Supabase client. Reads credentials from Vite env vars (VITE_SUPABASE_URL /
 * VITE_SUPABASE_ANON_KEY). Until those are set, `supabase` is null and the app
 * stays in local-only mode — so nothing breaks before the backend is wired up.
 *
 * The anon key is public by design; data is protected by Row-Level Security.
 */
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** True once real credentials are present. */
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true, // keep the user logged in across reloads
        autoRefreshToken: true,
      },
    })
  : null
