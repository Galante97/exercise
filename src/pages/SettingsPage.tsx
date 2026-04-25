import { useRef, useState } from 'react'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { exportDatabase, importDatabase } from '../lib/backupRestore'
import { db } from '../db/db'

export function SettingsPage() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [importing, setImporting] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      await exportDatabase()
    } finally {
      setExporting(false)
    }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    try {
      await importDatabase(file)
    } catch (err) {
      alert('Import failed. Make sure the file is a valid backup.')
      setImporting(false)
    }
  }

  const handleClearData = async () => {
    await db.delete()
    window.location.reload()
  }

  return (
    <div>
      <PageHeader title="Settings" />
      <div className="px-4 space-y-4 pb-4">
        <Card>
          <p className="text-sm font-semibold text-gray-900 mb-1">Backup & Restore</p>
          <p className="text-xs text-gray-500 mb-4">
            Export your full database as JSON. Import to restore from a backup (overwrites all current data).
          </p>
          <div className="space-y-2">
            <Button variant="secondary" fullWidth onClick={handleExport} disabled={exporting}>
              {exporting ? 'Exporting…' : 'Export data (JSON)'}
            </Button>
            <Button variant="secondary" fullWidth onClick={() => fileRef.current?.click()} disabled={importing}>
              {importing ? 'Importing…' : 'Import backup'}
            </Button>
            <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          </div>
        </Card>

        <Card className="border-red-100">
          <p className="text-sm font-semibold text-red-700 mb-1">Danger Zone</p>
          <p className="text-xs text-gray-500 mb-4">
            This will permanently delete all your data including exercises, logs, and check-ins.
          </p>
          {!confirmClear ? (
            <Button variant="danger" fullWidth onClick={() => setConfirmClear(true)}>
              Clear all data
            </Button>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-red-600 font-medium">Are you sure? This cannot be undone.</p>
              <div className="flex gap-2">
                <Button variant="secondary" fullWidth onClick={() => setConfirmClear(false)}>Cancel</Button>
                <Button variant="danger" fullWidth onClick={handleClearData}>Yes, delete everything</Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
