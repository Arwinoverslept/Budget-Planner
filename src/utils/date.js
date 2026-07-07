/**
 * Date helpers built on date-fns. We use string "month keys" ("YYYY-MM") as
 * the primary key for budgets and monthly grouping — they sort lexically,
 * compare cheaply, and are timezone-safe.
 */
import {
  format, parse, startOfMonth, endOfMonth, getDaysInMonth,
  isSameMonth as dfnsIsSameMonth, addDays, addWeeks, addMonths, getDay,
} from 'date-fns'

/** Today's date as "YYYY-MM-DD". */
export function todayISO() {
  return format(new Date(), 'yyyy-MM-dd')
}

/** Current time as "HH:mm". */
export function nowTime() {
  return format(new Date(), 'HH:mm')
}

/** A month key "YYYY-MM" from a Date (defaults to now). */
export function monthKeyOf(date = new Date()) {
  return format(date, 'yyyy-MM')
}

/** The month key for an ISO date string "YYYY-MM-DD" -> "YYYY-MM". */
export function monthKeyOfISO(isoDate) {
  return isoDate ? isoDate.slice(0, 7) : monthKeyOf()
}

/** Parses a month key "YYYY-MM" into a Date at the first of that month. */
export function dateFromMonthKey(monthKey) {
  return parse(monthKey, 'yyyy-MM', new Date())
}

/** "2026-07" -> "July 2026". */
export function monthLabel(monthKey) {
  return format(dateFromMonthKey(monthKey), 'MMMM yyyy')
}

/** "2026-07" -> "Jul" (short, for chart axes). */
export function monthShortLabel(monthKey) {
  return format(dateFromMonthKey(monthKey), 'MMM')
}

/**
 * The last `count` month keys ending at `fromKey` (inclusive), oldest first.
 * e.g. recentMonthKeys(6) -> [..., "2026-06", "2026-07"] — for comparisons.
 */
export function recentMonthKeys(count, fromKey = monthKeyOf()) {
  return Array.from({ length: count }, (_, i) => shiftMonthKey(fromKey, i - (count - 1)))
}

/** Number of days in the given month key. */
export function daysInMonthKey(monthKey) {
  return getDaysInMonth(dateFromMonthKey(monthKey))
}

/** Is the given month key the current (real-world) month? */
export function isCurrentMonth(monthKey, now = new Date()) {
  return dfnsIsSameMonth(dateFromMonthKey(monthKey), now)
}

/**
 * How many days have "elapsed" in a month — used for average-daily and
 * projections. For the current month that's today's day-of-month; for any
 * other month it's the full month length.
 */
export function elapsedDaysInMonth(monthKey, now = new Date()) {
  if (isCurrentMonth(monthKey, now)) return now.getDate()
  return daysInMonthKey(monthKey)
}

/** First / last ISO dates of a month key — handy for range filters. */
export function monthBounds(monthKey) {
  const d = dateFromMonthKey(monthKey)
  return {
    start: format(startOfMonth(d), 'yyyy-MM-dd'),
    end: format(endOfMonth(d), 'yyyy-MM-dd'),
  }
}

/** The previous / next month key relative to a given one. */
export function shiftMonthKey(monthKey, delta) {
  const d = dateFromMonthKey(monthKey)
  d.setMonth(d.getMonth() + delta)
  return format(d, 'yyyy-MM')
}

/**
 * The next occurrence date (ISO) for a recurring expense.
 * @param {string} isoDate  Current occurrence, "YYYY-MM-DD".
 * @param {'daily'|'weekly'|'monthly'} frequency
 */
export function nextRecurrenceDate(isoDate, frequency) {
  const d = new Date(`${isoDate}T00:00:00`)
  const next =
    frequency === 'daily' ? addDays(d, 1) : frequency === 'weekly' ? addWeeks(d, 1) : addMonths(d, 1)
  return format(next, 'yyyy-MM-dd')
}

/**
 * Builds a calendar grid for a month: an array of weeks, each a 7-slot array
 * where empty leading/trailing days are null. Weeks start on Sunday.
 */
export function calendarMatrix(monthKey) {
  const first = startOfMonth(dateFromMonthKey(monthKey))
  const days = daysInMonthKey(monthKey)
  const leading = getDay(first) // 0 (Sun) .. 6 (Sat)

  const cells = Array.from({ length: leading }, () => null)
  for (let day = 1; day <= days; day++) {
    cells.push({ day, date: `${monthKey}-${String(day).padStart(2, '0')}` })
  }
  while (cells.length % 7 !== 0) cells.push(null)

  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}
