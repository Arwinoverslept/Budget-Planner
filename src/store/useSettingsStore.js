import { create } from 'zustand'
import { repository } from '@/lib/repository'

/**
 * App-wide preferences: theme, currency, locale.
 *
 * State lives in the repository (Supabase per-user, or localStorage locally).
 * `hydrate` fills it on login; setters update locally then write through.
 */
const DEFAULTS = { theme: 'system', currency: 'PHP', locale: 'en-PH' }

/** Persists the current settings row. */
function persist(get) {
  const { theme, currency, locale } = get()
  repository.saveSettings({ theme, currency, locale }).catch((e) => console.error('saveSettings', e))
}

export const useSettingsStore = create((set, get) => ({
  ...DEFAULTS,

  hydrate: (settings) => set({ ...DEFAULTS, ...settings }),
  reset: () => set({ ...DEFAULTS }),

  setTheme: (theme) => {
    set({ theme })
    persist(get)
  },
  setCurrency: (currency) => {
    set({ currency })
    persist(get)
  },
  setLocale: (locale) => {
    set({ locale })
    persist(get)
  },
  toggleTheme: () => {
    set({ theme: get().theme === 'dark' ? 'light' : 'dark' })
    persist(get)
  },
}))
