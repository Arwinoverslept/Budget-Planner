import { Input, Select, Button } from '@/components/ui'
import { useCategoryStore } from '@/store'
import { PAYMENT_METHODS } from '@/constants'
import { hasActiveFilters } from '@/utils'

/**
 * Search + filter + sort controls for the transaction table.
 * Controlled: the parent owns filter state and passes `filters` + `onChange`
 * (a partial-patch updater) so pagination can reset when anything changes.
 */
export default function ExpenseFilters({ filters, onChange, onReset }) {
  const categories = useCategoryStore((s) => s.categories)
  const patch = (key) => (e) => onChange({ [key]: e.target.value })

  return (
    <div className="space-y-3">
      <Input
        placeholder="Search by name or notes…"
        icon="Search"
        value={filters.search}
        onChange={patch('search')}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Select
          placeholder="All categories"
          options={categories.map((c) => ({ value: c.id, label: c.name }))}
          value={filters.categoryId}
          onChange={patch('categoryId')}
        />
        <Select
          placeholder="All payment methods"
          options={PAYMENT_METHODS.map((m) => ({ value: m.value, label: m.label }))}
          value={filters.paymentMethod}
          onChange={patch('paymentMethod')}
        />
        <Input type="date" aria-label="From date" value={filters.dateFrom} onChange={patch('dateFrom')} />
        <Input type="date" aria-label="To date" value={filters.dateTo} onChange={patch('dateTo')} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500 dark:text-slate-400">Sort</span>
          <Select
            className="!h-9"
            options={[
              { value: 'date', label: 'Date' },
              { value: 'amount', label: 'Amount' },
              { value: 'name', label: 'Name' },
            ]}
            value={filters.sortBy}
            onChange={patch('sortBy')}
          />
          <Button
            variant="outline"
            size="sm"
            icon={filters.sortDir === 'asc' ? 'ArrowUp' : 'ArrowDown'}
            onClick={() => onChange({ sortDir: filters.sortDir === 'asc' ? 'desc' : 'asc' })}
          >
            {filters.sortDir === 'asc' ? 'Asc' : 'Desc'}
          </Button>
        </div>

        {hasActiveFilters(filters) && (
          <Button variant="ghost" size="sm" icon="X" onClick={onReset} className="ml-auto">
            Clear filters
          </Button>
        )}
      </div>
    </div>
  )
}
