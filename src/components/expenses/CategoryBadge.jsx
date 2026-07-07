import { useCategoryStore } from '@/store'
import { Icon } from '@/components/ui'
import { cn } from '@/utils'

/**
 * Renders a category as a colored chip (icon + name), resolving the id through
 * the store so deleted categories gracefully show as "Uncategorized".
 * Reused in the expense table, reports, and dashboard.
 */
export default function CategoryBadge({ categoryId, showIcon = true, className }) {
  const category = useCategoryStore((s) => s.getCategoryById(categoryId))

  return (
    <span
      className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', className)}
      style={{ backgroundColor: `${category.color}1a`, color: category.color }}
    >
      {showIcon && <Icon name={category.icon} size={13} />}
      {category.name}
    </span>
  )
}
