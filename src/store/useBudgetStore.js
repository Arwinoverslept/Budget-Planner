import { create } from 'zustand'
import { repository } from '@/lib/repository'

/**
 * Budgets store — a month-keyed map ("YYYY-MM" -> amount). Hydrated on login;
 * setBudget updates locally then writes through to the repository.
 */
export const useBudgetStore = create((set, get) => ({
  /** @type {import('@/lib/models').BudgetMap} */
  budgets: {},

  hydrate: (budgets) => set({ budgets: budgets ?? {} }),
  reset: () => set({ budgets: {} }),

  setBudget: (monthKey, amount) => {
    const value = Math.max(0, Number(amount) || 0)
    set((state) => ({ budgets: { ...state.budgets, [monthKey]: value } }))
    repository.setBudget(monthKey, value).catch((e) => console.error('setBudget', e))
  },

  getBudget: (monthKey) => get().budgets[monthKey] ?? 0,
  hasBudget: (monthKey) => monthKey in get().budgets,
  budgetedMonths: () => Object.keys(get().budgets).sort((a, b) => b.localeCompare(a)),
}))
