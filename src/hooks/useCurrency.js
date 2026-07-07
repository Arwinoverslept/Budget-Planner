import { useCallback } from 'react'
import { useSettingsStore } from '@/store'
import { formatCurrency, formatCompactCurrency } from '@/utils'

/**
 * Binds currency formatting to the user's Settings (currency + locale).
 * Returns memoized formatters so any component can show money consistently
 * without threading currency props everywhere.
 */
export function useCurrency() {
  const currency = useSettingsStore((s) => s.currency)
  const locale = useSettingsStore((s) => s.locale)

  const format = useCallback((amount) => formatCurrency(amount, currency, locale), [currency, locale])
  const formatCompact = useCallback(
    (amount) => formatCompactCurrency(amount, currency, locale),
    [currency, locale],
  )

  return { currency, locale, format, formatCompact }
}
