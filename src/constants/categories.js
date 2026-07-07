/**
 * Default expense categories.
 *
 * IDs are stable slugs (not random) so seeded categories keep a consistent
 * identity across sessions and any future data migrations. Each carries a
 * chart color and a lucide-react icon name (resolved to a component where
 * it's rendered — see utils/icons).
 */
export const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Food', color: '#f97316', icon: 'UtensilsCrossed', isDefault: true },
  { id: 'transportation', name: 'Transportation', color: '#3b82f6', icon: 'Bus', isDefault: true },
  { id: 'groceries', name: 'Groceries', color: '#22c55e', icon: 'ShoppingCart', isDefault: true },
  { id: 'bills', name: 'Bills', color: '#ef4444', icon: 'ReceiptText', isDefault: true },
  { id: 'shopping', name: 'Shopping', color: '#ec4899', icon: 'ShoppingBag', isDefault: true },
  { id: 'entertainment', name: 'Entertainment', color: '#a855f7', icon: 'Clapperboard', isDefault: true },
  { id: 'coffee', name: 'Coffee', color: '#b45309', icon: 'Coffee', isDefault: true },
  { id: 'fuel', name: 'Fuel', color: '#0ea5e9', icon: 'Fuel', isDefault: true },
  { id: 'car-maintenance', name: 'Car Maintenance', color: '#64748b', icon: 'Wrench', isDefault: true },
  { id: 'health', name: 'Health', color: '#14b8a6', icon: 'HeartPulse', isDefault: true },
  { id: 'subscription', name: 'Subscription', color: '#6366f1', icon: 'CalendarSync', isDefault: true },
  { id: 'miscellaneous', name: 'Miscellaneous', color: '#94a3b8', icon: 'Shapes', isDefault: true },
]

/** Fallback color for categories that were deleted but still referenced. */
export const UNKNOWN_CATEGORY = {
  id: 'unknown',
  name: 'Uncategorized',
  color: '#cbd5e1',
  icon: 'HelpCircle',
}
