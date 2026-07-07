/** Barrel export for constants. */
export * from './categories'
export * from './paymentMethods'
export * from './navigation'
export * from './currencies'

/** Budget-alert thresholds (percent of budget used). Order matters: ascending. */
export const BUDGET_ALERT_THRESHOLDS = [50, 75, 90, 100]

/** Default rows-per-page for the transaction history table. */
export const DEFAULT_PAGE_SIZE = 10
