/**
 * A curated list of currencies for the Settings dropdown. `code` is the ISO
 * 4217 code passed to Intl.NumberFormat; `locale` biases symbol rendering.
 * PHP is first since it's our default.
 */
export const CURRENCIES = [
  { code: 'PHP', name: 'Philippine Peso', locale: 'en-PH' },
  { code: 'USD', name: 'US Dollar', locale: 'en-US' },
  { code: 'EUR', name: 'Euro', locale: 'en-IE' },
  { code: 'GBP', name: 'British Pound', locale: 'en-GB' },
  { code: 'JPY', name: 'Japanese Yen', locale: 'ja-JP' },
  { code: 'AUD', name: 'Australian Dollar', locale: 'en-AU' },
  { code: 'CAD', name: 'Canadian Dollar', locale: 'en-CA' },
  { code: 'SGD', name: 'Singapore Dollar', locale: 'en-SG' },
  { code: 'HKD', name: 'Hong Kong Dollar', locale: 'en-HK' },
  { code: 'MYR', name: 'Malaysian Ringgit', locale: 'ms-MY' },
  { code: 'THB', name: 'Thai Baht', locale: 'th-TH' },
  { code: 'IDR', name: 'Indonesian Rupiah', locale: 'id-ID' },
  { code: 'VND', name: 'Vietnamese Dong', locale: 'vi-VN' },
  { code: 'INR', name: 'Indian Rupee', locale: 'en-IN' },
  { code: 'CNY', name: 'Chinese Yuan', locale: 'zh-CN' },
  { code: 'KRW', name: 'South Korean Won', locale: 'ko-KR' },
  { code: 'AED', name: 'UAE Dirham', locale: 'ar-AE' },
]

/** Preset color swatches offered in the category form. */
export const CATEGORY_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
  '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#64748b',
]
