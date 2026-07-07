import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { storage } from '@/lib/storage'
import { createId } from '@/utils/id'
import { nextRecurrenceDate, todayISO } from '@/utils/date'

/**
 * Expenses store — the primary transactional data.
 *
 * Every mutation is immutable and auto-persisted, so the dashboard, budget
 * math, and monthly totals all recompute the instant an expense changes
 * (components subscribe to `expenses` and derive stats via utils/calculations).
 */
export const useExpenseStore = create(
  persist(
    (set, get) => ({
      /** @type {import('@/lib/models').Expense[]} */
      expenses: [],

      /** Adds an expense; timestamps are stamped here. Returns the record. */
      addExpense: (data) => {
        const now = Date.now()
        const recurring = !!data.recurring && data.recurrence && data.recurrence !== 'none'
        const expense = {
          id: createId(),
          tags: [],
          favorite: false,
          recurring: false,
          recurrence: 'none',
          seriesId: null,
          receipt: '',
          notes: '',
          ...data,
          amount: Number(data.amount) || 0,
          // A recurring expense anchors a series so future occurrences group with it.
          recurring,
          seriesId: recurring ? data.seriesId ?? createId() : null,
          createdAt: now,
          updatedAt: now,
        }
        set((state) => ({ expenses: [expense, ...state.expenses] }))
        return expense
      },

      updateExpense: (id, patch) =>
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.id === id
              ? { ...e, ...patch, amount: patch.amount != null ? Number(patch.amount) || 0 : e.amount, updatedAt: Date.now() }
              : e,
          ),
        })),

      deleteExpense: (id) =>
        set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) })),

      toggleFavorite: (id) =>
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.id === id ? { ...e, favorite: !e.favorite, updatedAt: Date.now() } : e,
          ),
        })),

      /** Bulk insert (used by CSV import). Each row gets fresh ids/timestamps. */
      bulkAdd: (rows) => {
        const now = Date.now()
        const created = rows.map((data) => ({
          id: createId(),
          tags: [],
          favorite: false,
          recurring: false,
          notes: '',
          ...data,
          amount: Number(data.amount) || 0,
          createdAt: now,
          updatedAt: now,
        }))
        set((state) => ({ expenses: [...created, ...state.expenses] }))
        return created
      },

      /**
       * Rolls recurring expenses forward: for each recurring series, generates
       * any missing occurrences from its latest one up to today. Idempotent —
       * safe to call on every app load (bounded by today, no duplicates).
       * @returns {number} how many occurrences were created.
       */
      generateRecurring: () => {
        const today = todayISO()
        const recurring = get().expenses.filter(
          (e) => e.recurring && e.recurrence && e.recurrence !== 'none',
        )

        // Anchor each series on its latest occurrence.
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
          // Generate each due occurrence; cap protects against pathological loops.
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
              receipt: '', // don't duplicate heavy image data across occurrences
              createdAt: now,
              updatedAt: now,
            })
            cursor = next
          }
        }

        if (created.length) set((state) => ({ expenses: [...created, ...state.expenses] }))
        return created.length
      },
    }),
    {
      name: 'expenses',
      storage: createJSONStorage(() => storage),
    },
  ),
)
