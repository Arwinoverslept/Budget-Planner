import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { storage } from '@/lib/storage'

/**
 * App-wide preferences: theme, currency, locale.
 * Persisted so the user's choices survive reloads (auto-save).
 */
export const useSettingsStore = create(
  persist(
    (set, get) => ({
      theme: 'system', // 'light' | 'dark' | 'system'
      currency: 'PHP',
      locale: 'en-PH', // ensures the ₱ symbol renders

      setTheme: (theme) => set({ theme }),
      setCurrency: (currency) => set({ currency }),
      setLocale: (locale) => set({ locale }),

      /** Cycles light -> dark (used by the header toggle). */
      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
    }),
    {
      name: 'settings',
      storage: createJSONStorage(() => storage),
    },
  ),
)
