import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Card, Button, Icon, ConfirmDialog } from '@/components/ui'
import { exportAllData, importAllData } from '@/lib/storage'
import { downloadTextFile, todayISO } from '@/utils'

const BACKUP_APP = 'budget-planner'

/**
 * Backup & Restore — snapshots ALL app data (settings, categories, budgets,
 * expenses) to a single JSON file, and restores from one.
 *
 * Restore overwrites current data, so it's gated behind a confirm dialog and
 * followed by a reload to re-hydrate every Zustand store from storage.
 */
export default function BackupCard() {
  const fileRef = useRef(null)
  const [pending, setPending] = useState(null) // parsed data awaiting confirm

  const handleExport = () => {
    const payload = {
      app: BACKUP_APP,
      version: 1,
      exportedAt: new Date().toISOString(),
      data: exportAllData(),
    }
    downloadTextFile(JSON.stringify(payload, null, 2), `budget-planner-backup-${todayISO()}.json`, 'application/json')
    toast.success('Backup downloaded.')
  }

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      if (parsed?.app !== BACKUP_APP || !parsed.data) {
        throw new Error('Not a valid backup file')
      }
      setPending(parsed.data) // open confirm
    } catch {
      toast.error('That file isn’t a valid Budget Planner backup.')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const confirmRestore = () => {
    importAllData(pending)
    setPending(null)
    toast.success('Backup restored. Reloading…')
    // Reload so every persisted store re-hydrates from the restored data.
    setTimeout(() => window.location.reload(), 800)
  }

  return (
    <Card title="Backup & Restore" subtitle="Export or import all your data" icon="Download">
      <div className="space-y-3">
        <div className="flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 text-sm text-slate-500 dark:text-slate-400">
          <Icon name="Info" size={16} className="mt-0.5 shrink-0" />
          <p>
            Your data lives only in this browser. Export a backup regularly, and use it to move your
            data to another device.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" icon="Download" onClick={handleExport} fullWidth>
            Export Backup
          </Button>
          <Button variant="outline" icon="Upload" onClick={() => fileRef.current?.click()} fullWidth>
            Restore Backup
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleFile} className="hidden" />
        </div>
      </div>

      <ConfirmDialog
        open={!!pending}
        onClose={() => setPending(null)}
        onConfirm={confirmRestore}
        title="Restore this backup?"
        message="This will replace ALL current data (budgets, expenses, categories, and settings) with the backup's contents. This can't be undone."
        confirmLabel="Restore & Reload"
        tone="danger"
      />
    </Card>
  )
}
