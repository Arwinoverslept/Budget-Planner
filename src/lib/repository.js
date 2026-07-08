/**
 * Repository — the data-access layer that sits behind the stores.
 *
 * Two interchangeable backends behind ONE async interface:
 *   • cloud  — Supabase (when configured): per-user rows, protected by RLS.
 *   • local  — localStorage (fallback): keeps the offline app working.
 *
 * Stores call these functions; they never talk to Supabase or localStorage
 * directly. This is the seam the whole "cloud sync" design hinged on.
 */
import { supabase, isSupabaseConfigured } from './supabase'
import { storage } from './storage'
import { useAuthStore } from '@/store/useAuthStore'
import { DEFAULT_CATEGORIES } from '@/constants'

const uid = () => useAuthStore.getState().user?.id ?? null

const DEFAULT_SETTINGS = { currency: 'PHP', locale: 'en-PH', theme: 'system' }

/* ----------------------------- row mappers ------------------------------- */

const expenseFromRow = (r) => ({
  id: r.id,
  date: r.date,
  time: r.time ?? '',
  name: r.name,
  categoryId: r.category_id,
  amount: Number(r.amount) || 0,
  paymentMethod: r.payment_method,
  notes: r.notes ?? '',
  tags: r.tags ?? [],
  favorite: !!r.favorite,
  recurring: !!r.recurring,
  recurrence: r.recurrence ?? 'none',
  seriesId: r.series_id ?? null,
  receipt: r.receipt ?? '',
  createdAt: Number(r.created_at) || Date.now(),
  updatedAt: Number(r.updated_at) || Date.now(),
})

const expenseToRow = (e) => ({
  id: e.id,
  user_id: uid(),
  date: e.date,
  time: e.time,
  name: e.name,
  category_id: e.categoryId,
  amount: e.amount,
  payment_method: e.paymentMethod,
  notes: e.notes ?? '',
  tags: e.tags ?? [],
  favorite: !!e.favorite,
  recurring: !!e.recurring,
  recurrence: e.recurrence ?? 'none',
  series_id: e.seriesId ?? null,
  receipt: e.receipt ?? '',
  created_at: e.createdAt,
  updated_at: e.updatedAt,
})

const categoryFromRow = (r) => ({ id: r.id, name: r.name, color: r.color, icon: r.icon, isDefault: !!r.is_default })
const categoryToRow = (c) => ({ user_id: uid(), id: c.id, name: c.name, color: c.color, icon: c.icon, is_default: !!c.isDefault })

/* -------------------------------- cloud ---------------------------------- */

const cloud = {
  async loadAll() {
    const userId = uid()
    const [settingsRes, catsRes, budgetsRes, expensesRes] = await Promise.all([
      supabase.from('settings').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('categories').select('*').eq('user_id', userId),
      supabase.from('budgets').select('*').eq('user_id', userId),
      supabase.from('expenses').select('*').eq('user_id', userId).order('date', { ascending: false }),
    ])

    const firstError = settingsRes.error || catsRes.error || budgetsRes.error || expensesRes.error
    if (firstError) throw firstError

    // Seed default categories the first time this account is used.
    let categories = (catsRes.data ?? []).map(categoryFromRow)
    if (categories.length === 0) {
      await supabase.from('categories').insert(DEFAULT_CATEGORIES.map(categoryToRow))
      categories = DEFAULT_CATEGORIES
    }

    const settings = settingsRes.data
      ? { currency: settingsRes.data.currency, locale: settingsRes.data.locale, theme: settingsRes.data.theme }
      : DEFAULT_SETTINGS

    const budgets = {}
    for (const b of budgetsRes.data ?? []) budgets[b.month_key] = Number(b.amount) || 0

    return {
      settings,
      categories,
      budgets,
      expenses: (expensesRes.data ?? []).map(expenseFromRow),
    }
  },

  async saveSettings(s) {
    await supabase.from('settings').upsert({ user_id: uid(), ...s }, { onConflict: 'user_id' })
  },
  async upsertCategory(c) {
    await supabase.from('categories').upsert(categoryToRow(c), { onConflict: 'user_id,id' })
  },
  async deleteCategory(id) {
    await supabase.from('categories').delete().eq('user_id', uid()).eq('id', id)
  },
  async setBudget(monthKey, amount) {
    await supabase.from('budgets').upsert({ user_id: uid(), month_key: monthKey, amount }, { onConflict: 'user_id,month_key' })
  },
  async upsertExpense(e) {
    await supabase.from('expenses').upsert(expenseToRow(e))
  },
  async bulkUpsertExpenses(list) {
    if (list.length) await supabase.from('expenses').upsert(list.map(expenseToRow))
  },
  async deleteExpense(id) {
    await supabase.from('expenses').delete().eq('user_id', uid()).eq('id', id)
  },
}

/* -------------------------------- local ---------------------------------- */
/* localStorage blobs (plain JSON) so the app still works with no backend.   */

const read = (key, fallback) => {
  try {
    const raw = storage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => storage.setItem(key, JSON.stringify(value))

const local = {
  async loadAll() {
    return {
      settings: read('data:settings', DEFAULT_SETTINGS),
      categories: read('data:categories', DEFAULT_CATEGORIES),
      budgets: read('data:budgets', {}),
      expenses: read('data:expenses', []),
    }
  },
  async saveSettings(s) {
    write('data:settings', s)
  },
  async upsertCategory(c) {
    const list = read('data:categories', DEFAULT_CATEGORIES)
    const i = list.findIndex((x) => x.id === c.id)
    if (i >= 0) list[i] = c
    else list.push(c)
    write('data:categories', list)
  },
  async deleteCategory(id) {
    write('data:categories', read('data:categories', DEFAULT_CATEGORIES).filter((c) => c.id !== id))
  },
  async setBudget(monthKey, amount) {
    const b = read('data:budgets', {})
    b[monthKey] = amount
    write('data:budgets', b)
  },
  async upsertExpense(e) {
    const list = read('data:expenses', [])
    const i = list.findIndex((x) => x.id === e.id)
    if (i >= 0) list[i] = e
    else list.unshift(e)
    write('data:expenses', list)
  },
  async bulkUpsertExpenses(rows) {
    write('data:expenses', [...rows, ...read('data:expenses', [])])
  },
  async deleteExpense(id) {
    write('data:expenses', read('data:expenses', []).filter((e) => e.id !== id))
  },
}

/* ------------------------------ public API ------------------------------- */
/* Pick the backend once; every store imports these.                         */

export const repository = isSupabaseConfigured ? cloud : local
