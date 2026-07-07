import { useEffect } from 'react'
import { toast } from 'sonner'
import { useExpenseStore } from '@/store'

/**
 * Runs once on app load: materializes any due recurring expenses so the
 * ledger stays up to date without the user re-entering them. Idempotent.
 */
export function useRecurringGenerator() {
  const generateRecurring = useExpenseStore((s) => s.generateRecurring)

  useEffect(() => {
    const count = generateRecurring()
    if (count > 0) {
      toast.info(`Added ${count} recurring ${count === 1 ? 'expense' : 'expenses'}.`)
    }
  }, [generateRecurring])
}
