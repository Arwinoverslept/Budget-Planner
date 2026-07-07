import { useState } from 'react'
import { toast } from 'sonner'
import { Card, Button, Icon, ConfirmDialog } from '@/components/ui'
import { useCategoryStore } from '@/store'
import CategoryFormModal from './CategoryFormModal'

/**
 * Manage categories: add, edit, delete.
 *
 * Deleting a category does NOT touch historical expenses — the store's safe
 * lookup renders them as "Uncategorized" — so the confirm copy says exactly
 * that (no silent data loss).
 */
export default function CategoryManager() {
  const categories = useCategoryStore((s) => s.categories)
  const deleteCategory = useCategoryStore((s) => s.deleteCategory)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (category) => {
    setEditing(category)
    setFormOpen(true)
  }
  const handleDelete = () => {
    deleteCategory(deleting.id)
    toast.success('Category deleted.')
    setDeleting(null)
  }

  return (
    <Card
      title="Categories"
      subtitle={`${categories.length} categories`}
      icon="Shapes"
      action={
        <Button size="sm" icon="Plus" onClick={openAdd}>
          Add
        </Button>
      }
    >
      <div className="grid sm:grid-cols-2 gap-2">
        {categories.map((c) => (
          <div
            key={c.id}
            className="group flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
          >
            <span
              className="grid place-items-center w-9 h-9 rounded-lg shrink-0"
              style={{ backgroundColor: `${c.color}1a`, color: c.color }}
            >
              <Icon name={c.icon} size={18} />
            </span>
            <span className="font-medium text-sm truncate flex-1">{c.name}</span>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
              <button
                onClick={() => openEdit(c)}
                className="grid place-items-center w-8 h-8 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label={`Edit ${c.name}`}
              >
                <Icon name="Pencil" size={15} />
              </button>
              <button
                onClick={() => setDeleting(c)}
                className="grid place-items-center w-8 h-8 rounded-lg text-slate-400 hover:text-danger hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label={`Delete ${c.name}`}
              >
                <Icon name="Trash2" size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <CategoryFormModal open={formOpen} onClose={() => setFormOpen(false)} category={editing} />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title={`Delete "${deleting?.name}"?`}
        message="Existing expenses in this category won't be deleted — they'll show as “Uncategorized”. You can reassign them anytime."
        confirmLabel="Delete"
      />
    </Card>
  )
}
