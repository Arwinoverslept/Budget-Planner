import { create } from 'zustand'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

/**
 * Authentication state, backed by Supabase Auth.
 *
 * If Supabase isn't configured, the app runs in local-only mode: `initialized`
 * is immediately true and there's no user gate (preserves the offline app).
 * When configured, `init()` restores any existing session and subscribes to
 * auth changes so login/logout propagate everywhere.
 */
export const useAuthStore = create((set) => ({
  session: null,
  user: null,
  initialized: !isSupabaseConfigured, // no backend => nothing to wait for

  /** Restores the session and starts listening. Call once at app start. */
  init: async () => {
    if (!isSupabaseConfigured) {
      set({ initialized: true })
      return
    }
    const { data } = await supabase.auth.getSession()
    set({ session: data.session, user: data.session?.user ?? null, initialized: true })

    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null })
    })
  },

  // Thin wrappers — return Supabase's { data, error } so the UI handles errors.
  signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),

  // emailRedirectTo sends the confirmation link back to THIS deployment's
  // origin (localhost in dev, the Vercel URL in prod). The origin must also be
  // listed in Supabase → Authentication → URL Configuration → Redirect URLs.
  signUp: (email, password) =>
    supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    }),

  /** Re-sends the sign-up confirmation email. */
  resendConfirmation: (email) =>
    supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: window.location.origin },
    }),

  signOut: () => supabase.auth.signOut(),
}))
