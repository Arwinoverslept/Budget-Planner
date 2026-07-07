import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Modal, Button, Input, Icon, AVAILABLE_ICON_NAMES } from '@/components/ui'
import { useCategoryStore } from '@/store'
import { CATEGORY_COLORS } from '@/constants'
import { cn } from '@/utils'

/** Icons not meaningful as category icons (nav/ui chrome) are hidden here. */
const HIDDEN_ICONS = new Set([
  'LayoutDashboard', 'ChartPie', 'Menu', 'X', 'Moon', 'Sun', 'ChevronLeft',
  'ChevronRight', 'ChevronDown', 'ArrowUp', 'ArrowDown', 'ArrowUpDown',
  'Check', 'Search', 'Filter', 'Pencil', 'Trash2', 'Plus', 'Settings',
])
const PICKABLE_ICONS = AVAILABLE_ICON_NAMES.filter((n) => !HIDDEN_ICONS.has(n))

/**
 * Add / edit a category: name + color swatch + icon picker.
 * One modal for both flows (add when no `category`, else edit).
 */
export default function CategoryFormModal({ open, onClose, category = null }) {
  const addCategory = useCategoryStore((s) => s.addCategory)
  const updateCategory = useCategoryStore((s) => s.updateCategory)
  const isEditing = !!category

  const [name, setName] = useState('')
  const [color, setColor] = useState(CATEGORY_COLORS[0])
  const [icon, setIcon] = useState('Shapes')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setName(category?.name ?? '')
    setColor(category?.color ?? CATEGORY_COLORS[0])
    setIcon(category?.icon ?? 'Shapes')
    setError('')
  }, [open, category])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return setError('Category name is required.')

    if (isEditing) {
      updateCategory(category.id, { name: name.trim(), color, icon })
      toast.success('Category updated.')
    } else {
      addCategory({ name: name.trim(), color, icon })
      toast.success('Category added.')
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Category' : 'Add Category'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Live preview */}
        <div className="flex items-center gap-3">
          <span
            className="grid place-items-center w-11 h-11 rounded-xl shrink-0"
            style={{ backgroundColor: `${color}1a`, color }}
          >
            <Icon name={icon} size={22} />
          </span>
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Preview · <span className="font-medium text-slate-700 dark:text-slate-200">{name || 'Category name'}</span>
          </div>
        </div>

        <Input
          label="Name"
          placeholder="e.g. Pets"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (error) setError('')
          }}
          error={error}
          autoFocus
          required
        />

        {/* Color swatches */}
        <div>
          <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Color</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cn(
                  'w-8 h-8 rounded-full transition-transform hover:scale-110',
                  color === c && 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 ring-slate-400',
                )}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Icon picker */}
        <div>
          <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Icon</label>
          <div className="grid grid-cols-8 gap-2 max-h-40 overflow-y-auto p-1">
            {PICKABLE_ICONS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setIcon(n)}
                className={cn(
                  'grid place-items-center aspect-square rounded-lg border transition-colors',
                  icon === n
                    ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800',
                )}
                aria-label={n}
              >
                <Icon name={n} size={18} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" icon="Check">
            {isEditing ? 'Save Changes' : 'Add Category'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
