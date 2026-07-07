/**
 * Storage adapter — the SINGLE seam between our app state and where it lives.
 *
 * Today it wraps `localStorage` (fulfils auto-save + "never delete old months").
 * Tomorrow, to add cloud sync / multi-user, we only rewrite this file to talk
 * to an API — every Zustand store keeps working unchanged.
 *
 * Implements the interface Zustand's `persist` middleware expects
 * (getItem / setItem / removeItem), so it plugs straight into createJSONStorage.
 */

const PREFIX = 'budget-planner:'

/** Guards against SSR / disabled-storage environments. */
const hasLocalStorage = (() => {
  try {
    const t = '__bp_test__'
    window.localStorage.setItem(t, t)
    window.localStorage.removeItem(t)
    return true
  } catch {
    return false
  }
})()

/** In-memory fallback so the app never crashes if localStorage is unavailable. */
const memory = new Map()

export const storage = {
  getItem(name) {
    const key = PREFIX + name
    if (hasLocalStorage) return window.localStorage.getItem(key)
    return memory.has(key) ? memory.get(key) : null
  },
  setItem(name, value) {
    const key = PREFIX + name
    if (hasLocalStorage) window.localStorage.setItem(key, value)
    else memory.set(key, value)
  },
  removeItem(name) {
    const key = PREFIX + name
    if (hasLocalStorage) window.localStorage.removeItem(key)
    else memory.delete(key)
  },
}

/**
 * Reads every persisted key back as a plain object — used by Backup/Restore
 * later to snapshot the entire app state into a single JSON file.
 */
export function exportAllData() {
  const data = {}
  if (!hasLocalStorage) {
    for (const [key, value] of memory) {
      if (key.startsWith(PREFIX)) data[key.slice(PREFIX.length)] = JSON.parse(value)
    }
    return data
  }
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i)
    if (key?.startsWith(PREFIX)) {
      data[key.slice(PREFIX.length)] = JSON.parse(window.localStorage.getItem(key))
    }
  }
  return data
}

/** Writes a previously exported snapshot back into storage (Restore). */
export function importAllData(data) {
  Object.entries(data).forEach(([name, value]) => {
    storage.setItem(name, JSON.stringify(value))
  })
}
