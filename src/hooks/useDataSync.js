import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { isSupabaseConfigured } from '@/lib/supabase'
import { repository } from '@/lib/repository'
import { useAuthStore, useSettingsStore, useCategoryStore, useBudgetStore, useExpenseStore } from '@/store'

/** Pushes a loaded snapshot into every store. */
function hydrateAll(data) {
  useSettingsStore.getState().hydrate(data.settings)
  useCategoryStore.getState().hydrate(data.categories)
  useBudgetStore.getState().hydrate(data.budgets)
  useExpenseStore.getState().hydrate(data.expenses)
}

/** Clears every store (on logout). */
function resetAll() {
  useSettingsStore.getState().reset()
  useCategoryStore.getState().reset()
  useBudgetStore.getState().reset()
  useExpenseStore.getState().reset()
}

/**
 * Loads the active user's data into the stores after auth settles, and clears
 * it on logout. Returns `ready` — false while a load is in flight so the app
 * can show a boot screen instead of flashing empty data.
 *
 * Recurring expenses are materialized right after hydration (once the data
 * actually exists), then persisted by the store action itself.
 */
export function useDataSync() {
  const initialized = useAuthStore((s) => s.initialized)
  const userId = useAuthStore((s) => s.user?.id ?? null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!initialized) return

    // Cloud mode + logged out: nothing to load.
    if (isSupabaseConfigured && !userId) {
      resetAll()
      setReady(true)
      return
    }

    let cancelled = false
    setReady(false)
    ;(async () => {
      try {
        const data = await repository.loadAll()
        if (cancelled) return
        hydrateAll(data)
        const added = useExpenseStore.getState().generateRecurring()
        if (added > 0) toast.info(`Added ${added} recurring ${added === 1 ? 'expense' : 'expenses'}.`)
      } catch (e) {
        console.error('data sync failed', e)
        if (!cancelled) toast.error('Could not load your data. Please refresh.')
      } finally {
        if (!cancelled) setReady(true)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [initialized, userId])

  return ready
}
