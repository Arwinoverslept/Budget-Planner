/**
 * Data models (JSDoc typedefs).
 *
 * Plain JSDoc gives us IDE autocomplete + inline docs without adopting
 * TypeScript. These shapes are the contract shared across stores, utils,
 * and components. Optional fields (tags, recurring, favorite, receipt) are
 * declared now so the "extras" features slot in without a schema migration.
 */

/**
 * @typedef {Object} Expense
 * @property {string}   id            Unique id (crypto.randomUUID).
 * @property {string}   date          ISO date, "YYYY-MM-DD".
 * @property {string}   time          24h time, "HH:mm".
 * @property {string}   name          Expense description, e.g. "Lunch".
 * @property {string}   categoryId    References a Category.id.
 * @property {number}   amount        Positive number in the base currency.
 * @property {string}   paymentMethod One of PAYMENT_METHODS values.
 * @property {string}   [notes]       Optional free text.
 * @property {string[]} [tags]        Optional tags (extras feature).
 * @property {boolean}  [favorite]    Marked as a favorite/quick-add template.
 * @property {boolean}  [recurring]   Part of a recurring series.
 * @property {'none'|'daily'|'weekly'|'monthly'} [recurrence] Recurrence cadence.
 * @property {string|null} [seriesId] Groups occurrences of one recurring series.
 * @property {string}   [receipt]     Data-URL of an attached receipt image.
 * @property {number}   createdAt     Epoch ms when created.
 * @property {number}   updatedAt     Epoch ms when last edited.
 */

/**
 * @typedef {Object} Category
 * @property {string}  id     Unique id.
 * @property {string}  name   Display name, e.g. "Food".
 * @property {string}  color  Hex color used across charts & badges.
 * @property {string}  icon   lucide-react icon name.
 * @property {boolean} [isDefault] True for the seeded default categories.
 */

/**
 * Budgets are stored as a map keyed by month:
 * @typedef {Object.<string, number>} BudgetMap  e.g. { "2026-07": 2000 }
 */

/**
 * @typedef {Object} Settings
 * @property {'light'|'dark'|'system'} theme
 * @property {string} currency  ISO 4217 code, e.g. "USD".
 * @property {string} [locale]  BCP-47 locale for formatting, e.g. "en-US".
 */

export {} // keeps this a module (types only, no runtime exports)
