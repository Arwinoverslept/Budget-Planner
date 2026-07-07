import { Card, Select, Icon } from '@/components/ui'
import { useSettingsStore } from '@/store'
import { CURRENCIES } from '@/constants'
import { useCurrency } from '@/hooks/useCurrency'
import { cn } from '@/utils'

const THEMES = [
  { value: 'light', label: 'Light', icon: 'Sun' },
  { value: 'dark', label: 'Dark', icon: 'Moon' },
  { value: 'system', label: 'System', icon: 'Settings' },
]

/**
 * App preferences: currency (drives all money formatting via useCurrency)
 * and theme. Changing currency also stores the matching locale so the right
 * symbol renders.
 */
export default function PreferencesCard() {
  const theme = useSettingsStore((s) => s.theme)
  const setTheme = useSettingsStore((s) => s.setTheme)
  const currency = useSettingsStore((s) => s.currency)
  const setCurrency = useSettingsStore((s) => s.setCurrency)
  const setLocale = useSettingsStore((s) => s.setLocale)
  const { format } = useCurrency()

  const onCurrencyChange = (e) => {
    const next = CURRENCIES.find((c) => c.code === e.target.value)
    if (!next) return
    setCurrency(next.code)
    setLocale(next.locale)
  }

  return (
    <Card title="Preferences" subtitle="Currency & appearance" icon="Settings">
      <div className="space-y-5">
        <div>
          <Select
            label="Currency"
            options={CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} — ${c.name}` }))}
            value={currency}
            onChange={onCurrencyChange}
          />
          <p className="mt-1.5 text-xs text-slate-400">
            Example: <span className="font-medium">{format(1234.5)}</span>
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Theme</label>
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTheme(t.value)}
                className={cn(
                  'flex flex-col items-center gap-1.5 py-3 rounded-xl border text-sm transition-colors',
                  theme === t.value
                    ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800',
                )}
              >
                <Icon name={t.icon} size={20} />
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}
