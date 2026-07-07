import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { storage } from '@/lib/storage'
import { DEFAULT_CATEGORIES, UNKNOWN_CATEGORY } from '@/constants'
import { createId } from '@/utils/id'

/**
 * Categories store — seeded with the defaults, fully editable by the user.
 * Deleting a category does NOT rewrite historical expenses; instead lookups
 * fall back to UNKNOWN_CATEGORY so old data stays intact and readable.
 */
export const useCategoryStore = create(
  persist(
    (set, get) => ({
      categories: DEFAULT_CATEGORIES,

      /** Adds a new category; returns the created record. */
      addCategory: ({ name, color, icon }) => {
        const category = { id: createId(), name: name.trim(), color, icon: icon || 'Shapes' }
        set((state) => ({ categories: [...state.categories, category] }))
        return category
      },

      updateCategory: (id, patch) =>
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      deleteCategory: (id) =>
        set((state) => ({ categories: state.categories.filter((c) => c.id !== id) })),

      /** Safe lookup that never returns undefined. */
      getCategoryById: (id) =>
        get().categories.find((c) => c.id === id) ?? { ...UNKNOWN_CATEGORY, id: id ?? 'unknown' },

      resetToDefaults: () => set({ categories: DEFAULT_CATEGORIES }),
    }),
    {
      name: 'categories',
      storage: createJSONStorage(() => storage),
    },
  ),
)
