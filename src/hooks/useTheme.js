import { useEffect } from 'react'
import { useSettingsStore } from '@/store'

/**
 * Applies the user's theme preference to <html> and keeps it in sync.
 *
 * - 'light' / 'dark': force that mode.
 * - 'system': follow the OS, and live-update when the OS preference changes.
 *
 * Mounted once near the app root. Returns the current preference + a setter
 * so the toggle UI can drive it.
 */
export function useTheme() {
  const theme = useSettingsStore((s) => s.theme)
  const setTheme = useSettingsStore((s) => s.setTheme)
  const toggleTheme = useSettingsStore((s) => s.toggleTheme)

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')

    const apply = () => {
      const isDark = theme === 'dark' || (theme === 'system' && media.matches)
      root.classList.toggle('dark', isDark)
    }

    apply()
    // Only the 'system' setting needs to react to OS changes.
    if (theme === 'system') {
      media.addEventListener('change', apply)
      return () => media.removeEventListener('change', apply)
    }
  }, [theme])

  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  return { theme, isDark, setTheme, toggleTheme }
}
