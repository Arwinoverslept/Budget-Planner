/**
 * Payment methods used in the expense form and history filters.
 * `icon` is a lucide-react icon name.
 */
export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash', icon: 'Banknote' },
  { value: 'debit-card', label: 'Debit Card', icon: 'CreditCard' },
  { value: 'credit-card', label: 'Credit Card', icon: 'CreditCard' },
  { value: 'bank-transfer', label: 'Bank Transfer', icon: 'Landmark' },
  { value: 'e-wallet', label: 'E-Wallet', icon: 'Wallet' },
  { value: 'other', label: 'Other', icon: 'MoreHorizontal' },
]

export const PAYMENT_METHOD_LABELS = Object.fromEntries(
  PAYMENT_METHODS.map((m) => [m.value, m.label]),
)
