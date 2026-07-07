import { CategoryManager } from '@/components/categories'
import { PreferencesCard, BackupCard } from '@/components/settings'

/**
 * Settings page. Being built up incrementally:
 * - Step 7: Preferences (currency + theme) and Category management (below).
 * - Step 12: Backup & Restore (export/import all data).
 */
export default function Settings() {
  return (
    <div className="grid gap-6 lg:grid-cols-3 items-start">
      <div className="lg:col-span-1 space-y-6">
        <PreferencesCard />
        <BackupCard />
      </div>
      <div className="lg:col-span-2">
        <CategoryManager />
      </div>
    </div>
  )
}
