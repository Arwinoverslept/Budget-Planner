import { create } from 'zustand'
import { repository } from '@/lib/repository'
import { DEFAULT_CATEGORIES, UNKNOWN_CATEGORY } from '@/constants'
import { createId } from '@/utils/id'

/**
 * Categories store. Hydrated from the repository on login; mutations update
 * local state then write through. Deleting a category leaves historical
 * expenses intact — lookups fall back to "Uncategorized".
 */
export const useCategoryStore = create((set, get) => ({
  categories: DEFAULT_CATEGORIES,

  hydrate: (categories) => set({ categories: categories?.length ? categories : DEFAULT_CATEGORIES }),
  reset: () => set({ categories: DEFAULT_CATEGORIES }),

  addCategory: ({ name, color, icon }) => {
    const category = { id: createId(), name: name.trim(), color, icon: icon || 'Shapes', isDefault: false }
    set((state) => ({ categories: [...state.categories, category] }))
    repository.upsertCategory(category).catch((e) => console.error('upsertCategory', e))
    return category
  },

  updateCategory: (id, patch) => {
    let updated = null
    set((state) => ({
      categories: state.categories.map((c) => {
        if (c.id !== id) return c
        updated = { ...c, ...patch }
        return updated
      }),
    }))
    if (updated) repository.upsertCategory(updated).catch((e) => console.error('upsertCategory', e))
  },

  deleteCategory: (id) => {
    set((state) => ({ categories: state.categories.filter((c) => c.id !== id) }))
    repository.deleteCategory(id).catch((e) => console.error('deleteCategory', e))
  },

  getCategoryById: (id) =>
    get().categories.find((c) => c.id === id) ?? { ...UNKNOWN_CATEGORY, id: id ?? 'unknown' },

  resetToDefaults: () => set({ categories: DEFAULT_CATEGORIES }),
}))
