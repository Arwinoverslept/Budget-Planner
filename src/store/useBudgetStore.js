import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { storage } from '@/lib/storage'

/**
 * Budgets are stored per-month in a map keyed by "YYYY-MM".
 * This directly satisfies "save a separate budget for every month" and
 * "previous months are never deleted" — each month is an independent entry.
 */
export const useBudgetStore = create(
  persist(
    (set, get) => ({
      /** @type {import('@/lib/models').BudgetMap} */
      budgets: {},

      /** Sets (or updates) the budget for a month. Amount is coerced to a number. */
      setBudget: (monthKey, amount) =>
        set((state) => ({
          budgets: { ...state.budgets, [monthKey]: Math.max(0, Number(amount) || 0) },
        })),

      /** Returns the budget for a month, or 0 if none is set. */
      getBudget: (monthKey) => get().budgets[monthKey] ?? 0,

      /** True when a budget has been explicitly set for the month. */
      hasBudget: (monthKey) => monthKey in get().budgets,

      /** All month keys that have a budget, newest first (for History). */
      budgetedMonths: () => Object.keys(get().budgets).sort((a, b) => b.localeCompare(a)),
    }),
    {
      name: 'budgets',
      storage: createJSONStorage(() => storage),
    },
  ),
)
