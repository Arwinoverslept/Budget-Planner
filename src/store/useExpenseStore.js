import { create } from 'zustand'
import { repository } from '@/lib/repository'
import { createId } from '@/utils/id'
import { nextRecurrenceDate, todayISO } from '@/utils/date'

const logErr = (label) => (e) => console.error(label, e)

/** Builds a complete expense record from partial form data. */
function buildExpense(data, now = Date.now()) {
  const recurring = !!data.recurring && data.recurrence && data.recurrence !== 'none'
  return {
    id: createId(),
    tags: [],
    favorite: false,
    recurrence: 'none',
    seriesId: null,
    receipt: '',
    notes: '',
    ...data,
    amount: Number(data.amount) || 0,
    recurring,
    seriesId: recurring ? data.seriesId ?? createId() : null,
    createdAt: now,
    updatedAt: now,
  }
}

/**
 * Expenses store — the primary transactional data.
 *
 * Hydrated from the repository on login. Every mutation updates local state
 * (optimistic, instant UI) then writes through to the repository, so the
 * dashboard/budget recompute immediately and the change is persisted.
 */
export const useExpenseStore = create((set, get) => ({
  /** @type {import('@/lib/models').Expense[]} */
  expenses: [],

  hydrate: (expenses) => set({ expenses: expenses ?? [] }),
  reset: () => set({ expenses: [] }),

  addExpense: (data) => {
    const expense = buildExpense(data)
    set((state) => ({ expenses: [expense, ...state.expenses] }))
    repository.upsertExpense(expense).catch(logErr('addExpense'))
    return expense
  },

  updateExpense: (id, patch) => {
    let updated = null
    set((state) => ({
      expenses: state.expenses.map((e) => {
        if (e.id !== id) return e
        updated = {
          ...e,
          ...patch,
          amount: patch.amount != null ? Number(patch.amount) || 0 : e.amount,
          updatedAt: Date.now(),
        }
        return updated
      }),
    }))
    if (updated) repository.upsertExpense(updated).catch(logErr('updateExpense'))
  },

  deleteExpense: (id) => {
    set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) }))
    repository.deleteExpense(id).catch(logErr('deleteExpense'))
  },

  toggleFavorite: (id) => {
    let updated = null
    set((state) => ({
      expenses: state.expenses.map((e) => {
        if (e.id !== id) return e
        updated = { ...e, favorite: !e.favorite, updatedAt: Date.now() }
        return updated
      }),
    }))
    if (updated) repository.upsertExpense(updated).catch(logErr('toggleFavorite'))
  },

  bulkAdd: (rows) => {
    const now = Date.now()
    const created = rows.map((data) => buildExpense(data, now))
    set((state) => ({ expenses: [...created, ...state.expenses] }))
    repository.bulkUpsertExpenses(created).catch(logErr('bulkAdd'))
    return created
  },

  /**
   * Rolls recurring expenses forward to today (idempotent). Persists any
   * created occurrences. Returns how many were created.
   */
  generateRecurring: () => {
    const today = todayISO()
    const recurring = get().expenses.filter((e) => e.recurring && e.recurrence && e.recurrence !== 'none')

    const anchors = new Map()
    for (const e of recurring) {
      const key = e.seriesId || e.id
      const cur = anchors.get(key)
      if (!cur || e.date > cur.date) anchors.set(key, e)
    }

    const now = Date.now()
    const created = []
    for (const [seriesId, anchor] of anchors) {
      let cursor = anchor.date
      for (let i = 0; i < 1000; i++) {
        const next = nextRecurrenceDate(cursor, anchor.recurrence)
        if (next > today) break
        created.push({
          id: createId(),
          date: next,
          time: anchor.time,
          name: anchor.name,
          categoryId: anchor.categoryId,
          amount: anchor.amount,
          paymentMethod: anchor.paymentMethod,
          notes: anchor.notes,
          tags: anchor.tags ?? [],
          favorite: false,
          recurring: true,
          recurrence: anchor.recurrence,
          seriesId,
          receipt: '',
          createdAt: now,
          updatedAt: now,
        })
        cursor = next
      }
    }

    if (created.length) {
      set((state) => ({ expenses: [...created, ...state.expenses] }))
      repository.bulkUpsertExpenses(created).catch(logErr('generateRecurring'))
    }
    return created.length
  },
}))
